import { Runtime, TelemetryOptions } from '@temporalio/worker';
import { resolveTelemetry } from './resolveConfig';
import { generateCollectorConfig } from './sidecar/generateCollectorConfig';
import { loadFromEnv } from './env';
import { MetricsRouterOptions, ResolvedTelemetry, VendorCredentials } from './types';

export * from './types';

export interface MetricsRouterHandle {
  /** The exact telemetryOptions this router computed for Runtime.install(). */
  telemetryOptions: TelemetryOptions;
  /**
   * Calls Runtime.install() with the resolved config and returns the
   * installed Runtime. Must be called before Worker.create() — Temporal's
   * telemetry is process-global and configured once on the Runtime, not
   * per-Worker.
   */
  install(): Runtime;
  /** A small human-readable summary you can log at startup. */
  startupReport(): { toJSON(): Record<string, unknown>; log(): void };
  /**
   * Present only when mode === 'sidecar'. A ready-to-mount
   * otel-collector-config.yaml for the vendor you picked.
   */
  collectorConfigYaml?: string;
}

export function attachMetricsRouter(options: MetricsRouterOptions): MetricsRouterHandle {
  const resolved: ResolvedTelemetry = resolveTelemetry(options);

  const telemetryOptions: TelemetryOptions = {
    metrics: {
      ...resolved.metrics,
      metricPrefix: resolved.metricPrefix,
      globalTags: resolved.globalTags,
    } as TelemetryOptions['metrics'],
  };

  const handle: MetricsRouterHandle = {
    telemetryOptions,
    install() {
      return Runtime.install({ telemetryOptions });
    },
    startupReport() {
      const summary = {
        serviceName: options.serviceName,
        environment: options.environment,
        namespace: options.namespace,
        vendor: options.vendor,
        mode: options.mode ?? (options.vendor === 'prometheus' ? 'n/a (pull-based)' : 'collector'),
        metricPrefix: resolved.metricPrefix,
        exporter: 'prometheus' in resolved.metrics ? 'prometheus' : 'otel',
      };
      return {
        toJSON: () => summary,
        log: () => console.log('[temporal-metrics-router] startup config:', summary),
      };
    },
  };

  if (options.mode === 'sidecar') {
    const creds: VendorCredentials =
      !options.configSource || options.configSource === 'env' ? loadFromEnv() : options.configSource;
    handle.collectorConfigYaml = generateCollectorConfig(options, creds);
  }

  return handle;
}
