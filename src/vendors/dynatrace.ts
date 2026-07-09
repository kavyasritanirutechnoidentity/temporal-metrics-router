import { MetricsRouterOptions, ResolvedMetricsExporter, VendorCredentials } from '../types';

/**
 * dynatrace-otel: push OTLP/gRPC metrics either straight to your Dynatrace
 * environment (mode: 'direct') or to a Collector that fans out to Dynatrace
 * (mode: 'collector' / 'sidecar').
 *
 * For 'direct', you need:
 *   - OBS_OTLP_ENDPOINT = grpc://<your-environment-id>.live.dynatrace.com:443
 *   - OBS_API_TOKEN     = a Dynatrace API token with metrics.ingest scope
 * Verify the exact host/port against your Dynatrace tenant's docs — SaaS vs.
 * Managed vs. environment ActiveGate deployments use different hostnames.
 *
 * For 'collector' / 'sidecar', the worker only needs to reach the local
 * Collector; the Collector config (see sidecar/generateCollectorConfig.ts)
 * is what carries the Dynatrace endpoint + token.
 */
function resolveDynatraceOtel(
  options: MetricsRouterOptions,
  creds: VendorCredentials
): ResolvedMetricsExporter {
  const mode = options.mode ?? 'collector';
  const exportInterval = options.exportInterval ?? '30s';

  if (mode === 'direct') {
    if (!creds.otlpEndpoint) {
      throw new Error(
        "[temporal-metrics-router] dynatrace-otel in 'direct' mode requires an OTLP endpoint " +
          '(OBS_OTLP_ENDPOINT env var, or configSource.otlpEndpoint).'
      );
    }
    if (!creds.apiToken) {
      throw new Error(
        "[temporal-metrics-router] dynatrace-otel in 'direct' mode requires an API token " +
          '(OBS_API_TOKEN env var, or configSource.apiToken).'
      );
    }
    return {
      otel: {
        url: creds.otlpEndpoint,
        headers: {
          Authorization: `Api-Token ${creds.apiToken}`,
          ...(creds.headers ?? {}),
        },
        metricsExportInterval: exportInterval,
      },
    };
  }

  // collector / sidecar: push to the local collector, no credentials needed here
  const collectorUrl = creds.collectorUrl ?? 'grpc://localhost:4317';
  return {
    otel: {
      url: collectorUrl,
      headers: creds.headers ?? {},
      metricsExportInterval: exportInterval,
    },
  };
}

/**
 * dynatrace-oneagent: relies on a OneAgent installed on the host/container to
 * auto-capture process + infrastructure metrics, and additionally forwards
 * SDK-level metrics to OneAgent's local OTLP ingest listener.
 *
 * IMPORTANT CAVEAT: Temporal's built-in OTel exporter speaks OTLP/gRPC only.
 * OneAgent's local ingest listener is documented as an HTTP endpoint
 * (commonly http://localhost:14499/otlp/v1/metrics). That protocol mismatch
 * means you generally can't point Runtime.install() at OneAgent directly —
 * use mode: 'sidecar' so a tiny local Collector receives gRPC from the
 * worker and re-exports as HTTP to OneAgent's listener. Confirm the current
 * port/path against your installed OneAgent version's docs before relying
 * on this in production.
 */
function resolveDynatraceOneAgent(
  options: MetricsRouterOptions,
  creds: VendorCredentials
): ResolvedMetricsExporter {
  if (options.mode !== 'sidecar') {
    throw new Error(
      "[temporal-metrics-router] dynatrace-oneagent requires mode: 'sidecar' because Temporal's " +
        'OTLP exporter only speaks gRPC, while OneAgent ingest is HTTP-based. The sidecar Collector ' +
        'bridges that gap — see the generated collector config.'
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

export function resolveDynatrace(
  vendor: 'dynatrace-otel' | 'dynatrace-oneagent',
  options: MetricsRouterOptions,
  creds: VendorCredentials
): ResolvedMetricsExporter {
  return vendor === 'dynatrace-otel'
    ? resolveDynatraceOtel(options, creds)
    : resolveDynatraceOneAgent(options, creds);
}
