import type { ResolvedConfig, ResolvedMetricsExporter } from '../../types';

/**
 * Shared resolve logic for vendors that push OTLP metrics to a local collector/sidecar.
 * Eliminates duplication across dynatrace-oneagent, dynatrace-otel (collector mode),
 * and sumologic-otel.
 */
export function resolveOtelCollector(config: ResolvedConfig): ResolvedMetricsExporter {
  const collectorUrl = config.collectorUrl ?? 'grpc://localhost:4317';
  return {
    otel: {
      url: collectorUrl,
      headers: config.headers ?? {},
      metricsExportInterval: config.exportInterval,
    },
  };
}
