import type {
  CollectorConfigContext,
  MetricsVendor,
  VendorResolutionContext,
  VendorValidationContext,
} from '../../types';
import { ConfigurationError } from '../../errors';

export class DynatraceOneAgentVendor implements MetricsVendor {
  readonly name = 'dynatrace-oneagent' as const;
  readonly supportedModes = ['sidecar'] as const;
  readonly metadata = {
    displayName: 'Dynatrace OneAgent',
    description: 'Sidecar Collector that bridges gRPC OTLP metrics to the OneAgent HTTP ingest listener.',
    defaultMode: 'sidecar' as const,
    supportsSidecarCollector: true,
  };

  validate({ config }: VendorValidationContext): void {
    if (config.mode !== 'sidecar') {
      throw new ConfigurationError(
        "dynatrace-oneagent requires mode: 'sidecar' because Temporal's OTLP exporter only speaks gRPC, while OneAgent ingest is HTTP-based. The sidecar Collector bridges that gap."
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
  otlphttp/oneagent:
    # OneAgent's local ingest listener. Confirm host/port/path for your installed version.
    endpoint: http://localhost:14499/otlp
    headers:
      Authorization: "Api-Token ${config.apiToken ?? '<DT_API_TOKEN>'}"

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp/oneagent]
`.trim();
  }
}
