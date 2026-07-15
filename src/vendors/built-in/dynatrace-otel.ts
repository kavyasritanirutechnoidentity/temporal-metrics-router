import type {
  CollectorConfigContext,
  MetricsVendor,
  VendorResolutionContext,
  VendorValidationContext,
} from '../../types';
import { AuthenticationError, ConfigurationError } from '../../errors';
import { maskSecret } from '../../utils';

export class DynatraceOtelVendor implements MetricsVendor {
  readonly name = 'dynatrace-otel' as const;
  readonly supportedModes = ['direct', 'collector', 'sidecar'] as const;
  readonly metadata = {
    displayName: 'Dynatrace OTel',
    description: 'Native OTLP metrics to a Dynatrace endpoint or a local sidecar Collector.',
    defaultMode: 'collector' as const,
    supportsSidecarCollector: true,
  };

  validate({ config, logger }: VendorValidationContext): void {
    if (config.mode === 'direct') {
      if (!config.otlpEndpoint) {
        throw new AuthenticationError(
          "dynatrace-otel in 'direct' mode requires an OTLP endpoint (OBS_OTLP_ENDPOINT or config.otlpEndpoint)."
        );
      }
      if (!config.apiToken) {
        throw new AuthenticationError(
          "dynatrace-otel in 'direct' mode requires an API token (OBS_API_TOKEN or config.apiToken)."
        );
      }
      logger.debug('Dynatrace direct credentials present', {
        endpoint: config.otlpEndpoint,
        tokenPreview: maskSecret(config.apiToken),
      });
    }
  }

  resolve({ config }: VendorResolutionContext) {
    const mode = config.mode;
    const exportInterval = config.exportInterval;

    if (mode === 'direct') {
      return {
        otel: {
          url: config.otlpEndpoint!,
          headers: {
            ...(config.headers ?? {}),
            Authorization: `Api-Token ${config.apiToken!}`,
          },
          metricsExportInterval: exportInterval,
        },
      };
    }

    const collectorUrl = config.collectorUrl ?? 'grpc://localhost:4317';
    return {
      otel: {
        url: collectorUrl,
        headers: config.headers ?? {},
        metricsExportInterval: exportInterval,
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
  otlphttp/dynatrace:
    endpoint: ${config.otlpEndpoint ?? '<your-environment-id>.live.dynatrace.com/api/v2/otlp'}
    headers:
      Authorization: "Api-Token ${config.apiToken ?? '<DT_API_TOKEN>'}"

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp/dynatrace]
`.trim();
  }
}
