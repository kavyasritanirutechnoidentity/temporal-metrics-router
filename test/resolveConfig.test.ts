import { test, assertEqual, assertThrows, runAll } from './harness';
import { resolveTelemetry } from '../src/resolveConfig';
import { MetricsRouterOptions } from '../src/types';

// All tests use configSource with explicit credentials so they don't depend
// on the shell environment / are safe to run anywhere, including CI.

test('prometheus: defaults bind address when none given', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'prometheus',
    configSource: {},
  });
  assertEqual(result.metrics, { prometheus: { bindAddress: '0.0.0.0:9464' } });
});

test('prometheus: honors explicit bind address', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'prometheus',
    configSource: { prometheusBindAddress: '0.0.0.0:9111' },
  });
  assertEqual(result.metrics, { prometheus: { bindAddress: '0.0.0.0:9111' } });
});

test('prometheus: globalTags always include app_service', () => {
  const result = resolveTelemetry({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'prometheus',
    configSource: {},
  });
  assertEqual(result.globalTags, {
    app_service: 'payment-worker',
    environment: 'prod',
    app_namespace: 'payments',
  });
});

test('dynatrace-otel direct: throws without otlpEndpoint', () => {
  assertThrows(
    () =>
      resolveTelemetry({
        serviceName: 'svc',
        vendor: 'dynatrace-otel',
        mode: 'direct',
        configSource: { apiToken: 'token-only' },
      }),
    'requires an OTLP endpoint'
  );
});

test('dynatrace-otel direct: throws without apiToken', () => {
  assertThrows(
    () =>
      resolveTelemetry({
        serviceName: 'svc',
        vendor: 'dynatrace-otel',
        mode: 'direct',
        configSource: { otlpEndpoint: 'grpc://x.live.dynatrace.com:443' },
      }),
    'requires an API token'
  );
});

test('dynatrace-otel direct: builds Api-Token auth header when both present', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'dynatrace-otel',
    mode: 'direct',
    configSource: { otlpEndpoint: 'grpc://x.live.dynatrace.com:443', apiToken: 'dt0c01.abc' },
  });
  assertEqual(result.metrics, {
    otel: {
      url: 'grpc://x.live.dynatrace.com:443',
      headers: { Authorization: 'Api-Token dt0c01.abc' },
      metricsExportInterval: '30s',
    },
  });
});

test('dynatrace-otel collector mode: defaults to localhost collector, no credentials required', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'dynatrace-otel',
    mode: 'collector',
    configSource: {},
  });
  assertEqual(result.metrics, {
    otel: { url: 'grpc://localhost:4317', headers: {}, metricsExportInterval: '30s' },
  });
});

test('dynatrace-oneagent: throws unless mode is sidecar', () => {
  assertThrows(
    () =>
      resolveTelemetry({
        serviceName: 'svc',
        vendor: 'dynatrace-oneagent',
        mode: 'collector',
        configSource: {},
      }),
    "requires mode: 'sidecar'"
  );
});

test('dynatrace-oneagent: sidecar mode resolves to local collector url', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'dynatrace-oneagent',
    mode: 'sidecar',
    configSource: {},
  });
  assertEqual(result.metrics, {
    otel: { url: 'grpc://localhost:4317', headers: {}, metricsExportInterval: '30s' },
  });
});

test('sumologic-otel: throws on direct mode', () => {
  assertThrows(
    () =>
      resolveTelemetry({
        serviceName: 'svc',
        vendor: 'sumologic-otel',
        mode: 'direct',
        configSource: {},
      }),
    "does not support mode: 'direct'"
  );
});

test('sumologic-otel: collector mode succeeds', () => {
  const result = resolveTelemetry({
    serviceName: 'svc',
    vendor: 'sumologic-otel',
    mode: 'collector',
    configSource: { collectorUrl: 'grpc://otel-collector:4317' },
  });
  assertEqual(result.metrics, {
    otel: { url: 'grpc://otel-collector:4317', headers: {}, metricsExportInterval: '30s' },
  });
});

test('metricPrefix: defaults to temporal_ and is overridable', () => {
  const withDefault = resolveTelemetry({ serviceName: 's', vendor: 'prometheus', configSource: {} });
  assertEqual(withDefault.metricPrefix, 'temporal_');

  const withOverride = resolveTelemetry({
    serviceName: 's',
    vendor: 'prometheus',
    metricPrefix: 'custom_',
    configSource: {},
  });
  assertEqual(withOverride.metricPrefix, 'custom_');
});

runAll();
