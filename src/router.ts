import { Runtime, TelemetryOptions } from '@temporalio/worker';
import { loadConfiguration } from './config/loader';
import { validateAndNormalizeConfig } from './config/validator';
import { generateCollectorConfig } from './sidecar/generateCollectorConfig';
import { defaultLogger, type Logger } from './logger';
import { DefaultDiagnostics, type Diagnostics } from './diagnostics';
import { globalRegistry, registerBuiltinVendors, type VendorRegistry } from './vendors';
import { ConfigurationError, ValidationError } from './errors';
import { maskSecret } from './utils';
import { VERSION } from './version';
import type {
  HealthStatus,
  MetricsRouterHandle,
  MetricsRouterOptions,
  MetricsVendor,
  ResolvedConfig,
  ResolvedMetricsExporter,
  ResolvedTelemetry,
  RoutingMode,
  StartupReport,
  VendorPlugin,
} from './types';

export interface RouterDependencies {
  registry?: VendorRegistry;
  logger?: Logger;
  diagnostics?: Diagnostics;
}

function registerPlugins(registry: VendorRegistry, plugins?: VendorPlugin[]): void {
  if (!plugins) return;
  for (const plugin of plugins) {
    registry.register(plugin.vendor);
  }
}

function resolveDefaultMode(vendor: MetricsVendor, requestedMode?: RoutingMode): RoutingMode {
  if (requestedMode) return requestedMode;
  if (vendor.metadata?.defaultMode) return vendor.metadata.defaultMode;
  return vendor.supportedModes.includes('collector') ? 'collector' : vendor.supportedModes[0];
}

function buildTelemetryOptions(metrics: ResolvedMetricsExporter, config: ResolvedConfig): TelemetryOptions {
  return {
    metrics: {
      ...metrics,
      metricPrefix: config.metricPrefix,
      globalTags: config.globalTags,
    } as TelemetryOptions['metrics'],
  };
}

interface CoreResolution {
  config: ResolvedConfig;
  vendor: MetricsVendor;
  metrics: ResolvedMetricsExporter;
  telemetryOptions: TelemetryOptions;
  collectorConfigYaml?: string;
}

function coreResolve(
  options: MetricsRouterOptions,
  logger: Logger,
  registry: VendorRegistry,
  diagnostics: Diagnostics
): CoreResolution {
  const startTime = Date.now();

  registerBuiltinVendors(registry);
  registerPlugins(registry, options.plugins);

  const { config, loadTimeMs, modeDefaulted } = loadConfiguration(options, logger, startTime);
  diagnostics.recordConfigLoad(loadTimeMs);

  let normalized: ResolvedConfig;
  try {
    normalized = validateAndNormalizeConfig(config);
  } catch (error) {
    diagnostics.recordValidationFailure();
    throw error instanceof ValidationError ? error : new ValidationError(String(error), error);
  }

  const vendor = registry.get(normalized.vendor);
  normalized.mode = resolveDefaultMode(vendor, modeDefaulted ? undefined : normalized.mode);

  if (vendor.validate) {
    vendor.validate({ options, config: normalized, logger });
  }
  assertSupportedMode(vendor, normalized.mode);

  const metrics = vendor.resolve({ options, config: normalized, logger });
  const telemetryOptions = buildTelemetryOptions(metrics, normalized);

  let collectorConfigYaml: string | undefined;
  if (normalized.mode === 'sidecar') {
    collectorConfigYaml = generateCollectorConfig(vendor, { options, config: normalized, logger });
  }

  diagnostics.recordInitialization(startTime);
  return { config: normalized, vendor, metrics, telemetryOptions, collectorConfigYaml };
}

export function resolveTelemetry(options: MetricsRouterOptions, deps: RouterDependencies = {}): ResolvedTelemetry {
  const logger = deps.logger ?? options.logger ?? defaultLogger;
  const registry = deps.registry ?? globalRegistry;
  const diagnostics = deps.diagnostics ?? new DefaultDiagnostics();

  const { metrics, config } = coreResolve(options, logger, registry, diagnostics);
  return { metrics, metricPrefix: config.metricPrefix, globalTags: config.globalTags };
}

function assertSupportedMode(vendor: MetricsVendor, mode: RoutingMode): void {
  if (!vendor.supportedModes.includes(mode)) {
    throw new ConfigurationError(
      `Vendor "${vendor.name}" does not support mode "${mode}". ` +
        `Supported modes: ${vendor.supportedModes.join(', ')}`
    );
  }
}

export class MetricsRouter implements MetricsRouterHandle {
  static readonly VERSION = VERSION;

  static create(options: MetricsRouterOptions, deps: RouterDependencies = {}): MetricsRouter {
    return new MetricsRouter(options, deps);
  }

  static attach(options: MetricsRouterOptions, deps: RouterDependencies = {}): MetricsRouter {
    return new MetricsRouter(options, deps);
  }

  telemetryOptions: TelemetryOptions;
  collectorConfigYaml?: string;

  private readonly config: ResolvedConfig;
  private readonly vendor: MetricsVendor;
  private readonly logger: Logger;
  private readonly diagnostics: Diagnostics;

  constructor(options: MetricsRouterOptions, deps: RouterDependencies = {}) {
    this.logger = deps.logger ?? options.logger ?? defaultLogger;
    this.diagnostics = deps.diagnostics ?? new DefaultDiagnostics();
    const registry = deps.registry ?? globalRegistry;

    const resolved = coreResolve(options, this.logger, registry, this.diagnostics);

    this.config = resolved.config;
    this.vendor = resolved.vendor;
    this.telemetryOptions = resolved.telemetryOptions;
    this.collectorConfigYaml = resolved.collectorConfigYaml;
    this.diagnostics.setSelectedVendor(this.vendor.name);
  }

  install(): Runtime {
    if ((Runtime as any)['_instance']) {
      this.logger.warn('Temporal Runtime is already installed; using existing instance');
      return Runtime.instance();
    }

    this.logger.info('Installing Temporal Runtime with resolved telemetry options');
    return Runtime.install({ telemetryOptions: this.telemetryOptions });
  }

  startupReport(): StartupReport {
    const summary = {
      serviceName: this.config.serviceName,
      environment: this.config.environment,
      namespace: this.config.namespace,
      vendor: this.config.vendor,
      mode: this.config.mode,
      metricPrefix: this.config.metricPrefix,
      exporter: this.inferExporterName(),
      config: this.safeConfig(),
    };

    return {
      toJSON: () => summary,
      log: () => this.logger.info('[@kavyasritaniru/metrics-router] startup config', summary),
    };
  }

  healthCheck(): HealthStatus {
    const issues: string[] = [];
    const metrics = this.telemetryOptions.metrics as Record<string, any> | undefined;

    if (metrics && 'prometheus' in metrics) {
      if (!metrics.prometheus?.bindAddress) {
        issues.push('prometheus metrics missing bindAddress');
      }
    } else if (metrics && 'otel' in metrics) {
      if (!metrics.otel?.url) {
        issues.push('otel metrics missing url');
      }
      if (this.config.mode === 'direct' && this.config.vendor === 'dynatrace-otel' && !this.config.apiToken) {
        issues.push('direct mode for dynatrace-otel requires an API token');
      }
    } else {
      issues.push('telemetry metrics not resolved');
    }

    if (this.vendor.validate) {
      try {
        this.vendor.validate({
          options: this.config as MetricsRouterOptions,
          config: this.config,
          logger: this.logger,
        });
      } catch (error) {
        issues.push((error as Error).message);
      }
    }

    return { healthy: issues.length === 0, issues };
  }

  getDiagnostics() {
    return this.diagnostics.snapshot();
  }

  private inferExporterName(): string {
    const metrics = this.telemetryOptions.metrics as Record<string, unknown> | undefined;
    if (metrics && 'prometheus' in metrics) return 'prometheus';
    return 'otel';
  }

  private safeConfig(): Record<string, unknown> {
    return {
      ...this.config,
      apiToken: maskSecret(this.config.apiToken),
    };
  }
}

export function createMetricsRouter(options: MetricsRouterOptions, deps: RouterDependencies = {}): MetricsRouter {
  return new MetricsRouter(options, deps);
}

export function attachMetricsRouter(options: MetricsRouterOptions, deps: RouterDependencies = {}): MetricsRouter {
  return createMetricsRouter(options, deps);
}
