import { test, assertEqual, assertThrows } from './harness';
import { resolveTelemetry } from '../src';
import { NoopLogger } from '../src/logger';

const logger = new NoopLogger();
const base = { envPrefix: 'UNUSED_', logger };

test('prometheus: defaults bind address and globalTags', () => {
  const result = resolveTelemetry(
    {
      serviceName: 'payment-worker',
      environment: 'prod',
      namespace: 'payments',
      vendor: 'prometheus',
      configSource: {},
      ...base,
    },
    { logger }
  );
  assertEqual(result.metrics, { prometheus: { bindAddress: '0.0.0.0:9464' } });
  assertEqual(result.metricPrefix, 'temporal_');
  assertEqual(result.globalTags, { app_service: 'payment-worker', environment: 'prod', app_namespace: 'payments' });
});

test('prometheus: honors explicit bind address', () => {
  const result = resolveTelemetry(
    { serviceName: 'svc', vendor: 'prometheus', configSource: { prometheusBindAddress: '0.0.0.0:9111' }, ...base },
    { logger }
  );
  assertEqual(result.metrics, { prometheus: { bindAddress: '0.0.0.0:9111' } });
});

test('dynatrace-otel direct: builds Api-Token auth header', () => {
  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      mode: 'direct',
      configSource: { otlpEndpoint: 'grpc://x.live.dynatrace.com:443', apiToken: 'dt0c01.abc' },
      ...base,
    },
    { logger }
  );
  assertEqual(result.metrics, {
    otel: {
      url: 'grpc://x.live.dynatrace.com:443',
      headers: { Authorization: 'Api-Token dt0c01.abc' },
      metricsExportInterval: '30s',
    },
  });
});

test('dynatrace-otel direct: throws without otlpEndpoint', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        {
          serviceName: 'svc',
          vendor: 'dynatrace-otel',
          mode: 'direct',
          configSource: { apiToken: 'token-only' },
          ...base,
        },
        { logger }
      ),
    'requires an OTLP endpoint'
  );
});

test('dynatrace-otel direct: throws without apiToken', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        {
          serviceName: 'svc',
          vendor: 'dynatrace-otel',
          mode: 'direct',
          configSource: { otlpEndpoint: 'grpc://x:443' },
          ...base,
        },
        { logger }
      ),
    'requires an API token'
  );
});

test('dynatrace-otel collector: defaults to localhost collector', () => {
  const result = resolveTelemetry(
    { serviceName: 'svc', vendor: 'dynatrace-otel', mode: 'collector', configSource: {}, ...base },
    { logger }
  );
  assertEqual(result.metrics, {
    otel: { url: 'grpc://localhost:4317', headers: {}, metricsExportInterval: '30s' },
  });
});

test('dynatrace-otel: honors exportInterval override', () => {
  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      mode: 'collector',
      exportInterval: '1m',
      configSource: {},
      ...base,
    },
    { logger }
  );
  assertEqual((result.metrics as any).otel.metricsExportInterval, '1m');
});

test('dynatrace-oneagent: throws unless mode is sidecar', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'dynatrace-oneagent', mode: 'collector', configSource: {}, ...base },
        { logger }
      ),
    "requires mode: 'sidecar'"
  );
});

test('dynatrace-oneagent: sidecar mode resolves to local collector url', () => {
  const result = resolveTelemetry(
    { serviceName: 'svc', vendor: 'dynatrace-oneagent', mode: 'sidecar', configSource: {}, ...base },
    { logger }
  );
  assertEqual(result.metrics, { otel: { url: 'grpc://localhost:4317', headers: {}, metricsExportInterval: '30s' } });
});

test('sumologic-otel: throws on direct mode', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'sumologic-otel', mode: 'direct', configSource: {}, ...base },
        { logger }
      ),
    "does not support mode: 'direct'"
  );
});

test('sumologic-otel: collector mode succeeds', () => {
  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'sumologic-otel',
      mode: 'collector',
      configSource: { collectorUrl: 'grpc://otel-collector:4317' },
      ...base,
    },
    { logger }
  );
  assertEqual(result.metrics, {
    otel: { url: 'grpc://otel-collector:4317', headers: {}, metricsExportInterval: '30s' },
  });
});

test('metricPrefix: defaults to temporal_ and is overridable', () => {
  const withDefault = resolveTelemetry(
    { serviceName: 's', vendor: 'prometheus', configSource: {}, ...base },
    { logger }
  );
  assertEqual(withDefault.metricPrefix, 'temporal_');
  const withOverride = resolveTelemetry(
    { serviceName: 's', vendor: 'prometheus', metricPrefix: 'custom_', configSource: {}, ...base },
    { logger }
  );
  assertEqual(withOverride.metricPrefix, 'custom_');
});

test('globalTags: includes custom tags merged with service labels', () => {
  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'prometheus',
      environment: 'prod',
      globalTags: { team: 'payments' },
      configSource: {},
      ...base,
    },
    { logger }
  );
  assertEqual(result.globalTags, { app_service: 'svc', team: 'payments', environment: 'prod' });
});

test('invalid vendor throws InvalidVendorError', () => {
  assertThrows(
    () => resolveTelemetry({ serviceName: 'svc', vendor: 'not-real', configSource: {}, ...base }, { logger }),
    'Unknown vendor'
  );
});

test('unsupported mode throws ConfigurationError', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'sumologic-otel', mode: 'direct', configSource: {}, ...base },
        { logger }
      ),
    'does not support mode'
  );
});
