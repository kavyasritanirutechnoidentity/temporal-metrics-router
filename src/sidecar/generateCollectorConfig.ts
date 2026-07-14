import { MetricsRouterOptions, VendorCredentials } from '../types';

/**
 * Produces a ready-to-mount otel-collector-config.yaml for the vendor you
 * picked. This is meant for `mode: 'sidecar'`: the worker pushes gRPC OTLP
 * to this Collector on localhost, and the Collector's exporter section
 * carries the real vendor destination + credentials — so secrets live in the
 * Collector's environment, not in the worker process.
 *
 * These exporter blocks are a reasonable starting point, not a guarantee —
 * always cross-check exporter names/fields against the OTel Collector
 * Contrib version you actually deploy, since those evolve.
 */
export function generateCollectorConfig(
  options: MetricsRouterOptions,
  creds: VendorCredentials
): string {
  const receiverBlock = `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
`;

  const processorBlock = `processors:
  batch: {}
`;

  const serviceHeader = `service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [${exporterName(options)}]
`;

  return [receiverBlock, exportersBlock(options, creds), processorBlock, serviceHeader].join('\n');
}

function exporterName(options: MetricsRouterOptions): string {
  switch (options.vendor) {
    case 'dynatrace-otel':
      return 'otlphttp/dynatrace';
    case 'dynatrace-oneagent':
      return 'otlphttp/oneagent';
    case 'sumologic-otel':
      return 'otlphttp/sumologic';
    case 'prometheus':
      return 'prometheus';
  }
}

function exportersBlock(options: MetricsRouterOptions, creds: VendorCredentials): string {
  switch (options.vendor) {
    case 'dynatrace-otel':
      return `exporters:
  otlphttp/dynatrace:
    endpoint: ${creds.otlpEndpoint ?? '<your-environment-id>.live.dynatrace.com/api/v2/otlp'}
    headers:
      Authorization: "Api-Token ${creds.apiToken ?? '<DT_API_TOKEN>'}"
`;
    case 'dynatrace-oneagent':
      return `exporters:
  otlphttp/oneagent:
    # OneAgent's local ingest listener. Confirm host/port/path for your
    # installed OneAgent version before relying on this in production.
    endpoint: http://localhost:14499/otlp
`;
    case 'sumologic-otel':
      return `exporters:
  otlphttp/sumologic:
    # Create an OTLP/HTTP Source (not HTTP Logs & Metrics) in Sumo Logic.
    # The exporter automatically appends /v1/metrics to the source URL.
    endpoint: ${creds.otlpEndpoint ?? '<your-sumologic-otlp-http-source-url>'}
`;
    case 'prometheus':
      // Sidecar mode is a no-op for Prometheus; included for completeness.
      return `exporters:
  prometheus:
    endpoint: 0.0.0.0:9464
`;
  }
}
