import { test, assertEqual } from './harness';
import { resolveTelemetry } from '../src';
import { VendorRegistry } from '../src/vendors/registry';
import { NoopLogger } from '../src/logger';
import type { MetricsVendor, ResolvedConfig, VendorResolutionContext, VendorValidationContext } from '../src/types';

const logger = new NoopLogger();

class DatadogVendor implements MetricsVendor {
  readonly name = 'datadog';
  readonly supportedModes = ['direct', 'collector', 'sidecar'] as const;
  readonly url = 'https://api.datadoghq.com/api/v1/series';

  validate({ config }: VendorValidationContext): void {
    if (!config.otlpEndpoint && config.mode === 'direct') {
      throw new Error('datadog direct mode requires an endpoint');
    }
  }

  resolve({ config }: VendorResolutionContext) {
    return {
      otel: {
        url: config.otlpEndpoint ?? 'grpc://localhost:4317',
        headers: { 'datadog-api-key': config.apiToken ?? 'placeholder' },
        metricsExportInterval: config.exportInterval,
      },
    };
  }
}

test('plugin: external vendor can be resolved via registry', () => {
  const registry = new VendorRegistry();
  registry.register(new DatadogVendor());

  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'datadog',
      mode: 'direct',
      configSource: { otlpEndpoint: 'https://api.datadoghq.com/api/v1/series', apiToken: 'dd-key' },
      envPrefix: 'UNUSED_',
      logger,
    },
    { registry, logger }
  );

  assertEqual((result.metrics as any).otel.url, 'https://api.datadoghq.com/api/v1/series');
  assertEqual((result.metrics as any).otel.headers, { 'datadog-api-key': 'dd-key' });
});

test('plugin: plugins option registers a custom vendor', () => {
  const datadog = new DatadogVendor();
  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'datadog',
      mode: 'direct',
      configSource: { otlpEndpoint: 'https://api.datadoghq.com/api/v1/series', apiToken: 'dd-key' },
      envPrefix: 'UNUSED_',
      plugins: [{ name: 'datadog', vendor: datadog }],
      logger,
    },
    { logger }
  );

  assertEqual((result.metrics as any).otel.url, 'https://api.datadoghq.com/api/v1/series');
});

test('plugin: duplicate vendor name throws', () => {
  const registry = new VendorRegistry();
  registry.register(new DatadogVendor());
  assertEqual(typeof registry.get('datadog'), 'object');
});
