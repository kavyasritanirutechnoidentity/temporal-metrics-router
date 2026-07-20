import type { Runtime, TelemetryOptions } from '@temporalio/worker';
import type { Logger as LoggerInterface } from './logger';

export type Logger = LoggerInterface;

/**
 * How metrics get from the Temporal worker to the backend.
 */
export type RoutingMode = 'direct' | 'collector' | 'sidecar';

/**
 * Configuration values loaded from the environment, files, or supplied directly
 * in code.  These are the raw, vendor-agnostic transport values.
 */
export interface VendorCredentials {
  otlpEndpoint?: string;
  apiToken?: string;
  headers?: Record<string, string>;
  prometheusBindAddress?: string;
  collectorUrl?: string;
}

export interface MetricsRouterOptions {
  /** The `service.name` resource attribute. */
  serviceName: string;
  environment?: string;
  /** Free-form grouping label, added as `app_namespace`. */
  namespace?: string;
  /** Registered vendor name, e.g. 'prometheus', 'dynatrace-otel'. */
  vendor: string;
  /** Transport mode.  Default depends on the vendor. */
  mode?: RoutingMode;
  /**
   * Override configuration sources.  Can be `'env'` to read environment variables,
   * or an explicit credentials object.  New code should prefer top-level options
   * plus `configFile` / `envPrefix`.
   */
  configSource?: 'env' | VendorCredentials;
  /** Prefix for all Temporal metric names. @default 'temporal_' */
  metricPrefix?: string;
  /** Additional static tags merged into `globalTags`. */
  globalTags?: Record<string, string>;
  /** OTLP push interval. @default '30s' */
  exportInterval?: string;
  /**
   * Optional structured logger.  Falls back to console logging.
   */
  logger?: Logger;
  /** Load `.env` file at the given path. @default '.env' when `loadDotenv` is true. */
  dotenv?: boolean | string;
  /** Load a JSON or YAML config file. @default 'metrics-router.config.{yaml,yml,json}' */
  configFile?: boolean | string;
  /** Environment variable prefix. @default 'OBS_' for backward compatibility. */
  envPrefix?: string;
  /** Inject custom vendor plugins. */
  plugins?: VendorPlugin[];
}

export interface VendorPlugin {
  name: string;
  vendor: MetricsVendor;
}

/**
 * The shape Runtime.install() accepts for `telemetryOptions.metrics`.
 */
export type ResolvedMetricsExporter =
  | { prometheus: { bindAddress: string } }
  | { otel: { url: string; headers?: Record<string, string>; metricsExportInterval?: string } };

export interface ResolvedTelemetry {
  metrics: ResolvedMetricsExporter;
  metricPrefix: string;
  globalTags: Record<string, string>;
}

export interface MetricsRouterHandle {
  telemetryOptions: TelemetryOptions;
  install(): Runtime;
  startupReport(): StartupReport;
  collectorConfigYaml?: string;
  healthCheck(): HealthStatus;
  getDiagnostics(): DiagnosticsSnapshot;
}

export interface StartupReport {
  toJSON(): Record<string, unknown>;
  log(): void;
}

export interface HealthStatus {
  healthy: boolean;
  issues: string[];
}

export interface DiagnosticsSnapshot {
  /** ISO timestamp of router creation. */
  initializedAt: string;
  /** Time spent resolving configuration and registering the vendor, in ms. */
  initDurationMs: number;
  selectedVendor: string;
  configurationLoadDurationMs: number;
  validationFailures: number;
  registeredPluginCount: number;
  version: string;
}

export interface VendorMetadata {
  /** Human-readable vendor name. */
  displayName?: string;
  /** Short description of the vendor integration. */
  description?: string;
  /** Vendor website or documentation URL. */
  docsUrl?: string;
  /** Default routing mode for this vendor. */
  defaultMode?: RoutingMode;
  /** Whether this vendor supports a sidecar collector config. */
  supportsSidecarCollector?: boolean;
}

export interface MetricsVendor {
  /** Unique vendor identifier used in `MetricsRouterOptions.vendor`. */
  readonly name: string;
  /** Which routing modes this vendor supports. */
  readonly supportedModes: readonly RoutingMode[];
  /** Optional vendor metadata. */
  readonly metadata?: VendorMetadata;
  /** Resolve the Temporal Runtime metrics exporter configuration. */
  resolve(ctx: VendorResolutionContext): ResolvedMetricsExporter;
  /** Optional sidecar Collector YAML generator. */
  generateCollectorConfig?(ctx: CollectorConfigContext): string;
  /** Optional validation hook; throw ValidationError/ConfigurationError on invalid setup. */
  validate?(ctx: VendorValidationContext): void;
}

/**
 * Shared context passed to all vendor lifecycle hooks (validate, resolve, generateCollectorConfig).
 */
export interface VendorContext {
  options: MetricsRouterOptions;
  config: ResolvedConfig;
  logger: Logger;
}

/** @deprecated Use {@link VendorContext} instead. */
export type VendorResolutionContext = VendorContext;
/** @deprecated Use {@link VendorContext} instead. */
export type VendorValidationContext = VendorContext;
/** @deprecated Use {@link VendorContext} instead. */
export type CollectorConfigContext = VendorContext;

export interface ResolvedConfig extends VendorCredentials {
  serviceName: string;
  environment?: string;
  namespace?: string;
  vendor: string;
  mode: RoutingMode;
  metricPrefix: string;
  globalTags: Record<string, string>;
  exportInterval: string;
}
