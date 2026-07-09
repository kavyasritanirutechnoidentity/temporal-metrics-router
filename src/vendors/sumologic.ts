import { MetricsRouterOptions, ResolvedMetricsExporter, VendorCredentials } from '../types';

/**
 * sumologic-otel: Sumo Logic doesn't offer a public OTLP/gRPC ingest endpoint
 * for direct SDK pushes — the supported path is via an OpenTelemetry
 * Collector running their `sumologicexporter` (or an HTTP Source URL). So
 * this profile refuses 'direct' mode and always routes the worker to a local
 * Collector; the Collector config carries the real Sumo Logic destination.
 */
export function resolveSumoLogic(
  options: MetricsRouterOptions,
  creds: VendorCredentials
): ResolvedMetricsExporter {
  if (options.mode === 'direct') {
    throw new Error(
      "[temporal-metrics-router] sumologic-otel does not support mode: 'direct' — Sumo Logic " +
        "ingests via a Collector, not a direct OTLP endpoint. Use 'collector' or 'sidecar'."
    );
  }

  const collectorUrl = creds.collectorUrl ?? 'grpc://localhost:4317';
  return {
    otel: {
      url: collectorUrl,
      headers: creds.headers ?? {},
      metricsExportInterval: options.exportInterval ?? '30s',
    },
  };
}
