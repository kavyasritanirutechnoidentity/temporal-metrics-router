import type {
  CollectorConfigContext,
  MetricsVendor,
  VendorResolutionContext,
  VendorValidationContext,
} from '../../types';
import { AuthenticationError, ConfigurationError } from '../../errors';

export class SumoLogicOtelVendor implements MetricsVendor {
  readonly name = 'sumologic-otel' as const;
  readonly supportedModes = ['collector', 'sidecar'] as const;
  readonly metadata = {
    displayName: 'Sumo Logic OTel',
    description: 'OTLP metrics forwarded through a sidecar Collector to a Sumo Logic OTLP/HTTP source.',
    defaultMode: 'collector' as const,
    supportsSidecarCollector: true,
  };

  validate({ config }: VendorValidationContext): void {
    if (config.mode === 'direct') {
      throw new ConfigurationError(
        "sumologic-otel does not support mode: 'direct' — Sumo Logic ingests via a Collector. Use 'collector' or 'sidecar'."
      );
    }
    if (config.mode === 'sidecar' && !config.otlpEndpoint) {
      throw new AuthenticationError(
        "sumologic-otel in 'sidecar' mode requires an OTLP/HTTP Source URL to generate the Collector config."
      );
    }
  }

  resolve({ config }: VendorResolutionContext) {
    const collectorUrl = config.collectorUrl ?? 'grpc://localhost:4317';
    return {
      otel: {
        url: collectorUrl,
        headers: config.headers ?? {},
        metricsExportInterval: config.exportInterval,
      },
    };
  }

  generateCollectorConfig({ config }: CollectorConfigContext): string {
    return `
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:
  batch: {}

exporters:
  otlphttp/sumologic:
    # Create an OTLP/HTTP Source (not HTTP Logs & Metrics) in Sumo Logic.
    # The exporter appends /v1/metrics to the source URL automatically.
    endpoint: ${config.otlpEndpoint ?? '<your-sumologic-otlp-http-source-url>'}

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp/sumologic]
`.trim();
  }
}
