import { writeFileSync, unlinkSync } from 'fs';
import { test, assertEqual, assertThrows } from './harness';
import { resolveTelemetry } from '../src';
import { NoopLogger } from '../src/logger';

const logger = new NoopLogger();

function clearObsEnv() {
  const keys = [
    'OBS_OTLP_ENDPOINT',
    'OBS_API_TOKEN',
    'OBS_PROMETHEUS_BIND',
    'OBS_COLLECTOR_URL',
    'OBS_EXTRA_HEADERS',
    'OBS_VENDOR',
    'OBS_SERVICE_NAME',
    'OBS_ENVIRONMENT',
    'OBS_NAMESPACE',
    'OBS_METRIC_PREFIX',
    'OBS_EXPORT_INTERVAL',
  ];
  for (const k of keys) delete process.env[k];
}

test('loader: reads environment variables with OBS_ prefix', () => {
  clearObsEnv();
  process.env.OBS_OTLP_ENDPOINT = 'grpc://env:443';
  process.env.OBS_API_TOKEN = 'env-token';
  process.env.OBS_EXTRA_HEADERS = 'team=payments';

  const result = resolveTelemetry(
    { serviceName: 'svc', vendor: 'dynatrace-otel', mode: 'direct', configSource: 'env', envPrefix: 'OBS_', logger },
    { logger }
  );

  assertEqual((result.metrics as any).otel.url, 'grpc://env:443');
  assertEqual((result.metrics as any).otel.headers, { team: 'payments', Authorization: 'Api-Token env-token' });

  clearObsEnv();
});

test('loader: YAML config file loads and code overrides it', () => {
  clearObsEnv();
  const yamlPath = '/tmp/metrics-router.test.yaml';
  writeFileSync(
    yamlPath,
    `
vendor: dynatrace-otel
mode: direct
serviceName: file-svc
metricPrefix: file_
exportInterval: 1m
credentials:
  otlpEndpoint: grpc://file:443
  apiToken: file-token
`
  );

  const result = resolveTelemetry(
    {
      serviceName: 'code-svc',
      vendor: 'dynatrace-otel',
      mode: 'direct',
      configFile: yamlPath,
      configSource: { apiToken: 'code-token' },
      envPrefix: 'OBS_',
      logger,
    },
    { logger }
  );

  assertEqual((result.metrics as any).otel.url, 'grpc://file:443');
  assertEqual((result.metrics as any).otel.headers, { Authorization: 'Api-Token code-token' });
  assertEqual(result.metricPrefix, 'file_');
  assertEqual(result.globalTags.app_service, 'code-svc');

  clearObsEnv();
  unlinkSync(yamlPath);
});

test('loader: JSON config file loads', () => {
  clearObsEnv();
  const jsonPath = '/tmp/metrics-router.test.json';
  writeFileSync(
    jsonPath,
    JSON.stringify({
      vendor: 'prometheus',
      serviceName: 'json-svc',
      mode: 'collector',
      credentials: { prometheusBindAddress: '0.0.0.0:9777' },
    })
  );

  const result = resolveTelemetry(
    { serviceName: 'svc', vendor: 'prometheus', configFile: jsonPath, configSource: {}, envPrefix: 'OBS_', logger },
    { logger }
  );

  assertEqual((result.metrics as any).prometheus.bindAddress, '0.0.0.0:9777');
  assertEqual(result.globalTags.app_service, 'svc');

  clearObsEnv();
  unlinkSync(jsonPath);
});

test('loader: dotenv file loads and explicit env overrides it', () => {
  clearObsEnv();
  const envPath = '/tmp/metrics-router.test.env';
  writeFileSync(
    envPath,
    'OBS_OTLP_ENDPOINT=grpc://dotenv:443\nOBS_API_TOKEN=dotenv-token\nOBS_METRIC_PREFIX=dotenv_\n'
  );
  process.env.OBS_API_TOKEN = 'env-token';

  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      mode: 'direct',
      dotenv: envPath,
      configSource: 'env',
      envPrefix: 'OBS_',
      logger,
    },
    { logger }
  );

  assertEqual((result.metrics as any).otel.url, 'grpc://dotenv:443');
  assertEqual((result.metrics as any).otel.headers, { Authorization: 'Api-Token env-token' });
  assertEqual(result.metricPrefix, 'dotenv_');

  clearObsEnv();
  unlinkSync(envPath);
});

test('loader: code configSource has highest precedence', () => {
  clearObsEnv();
  process.env.OBS_OTLP_ENDPOINT = 'grpc://env:443';
  process.env.OBS_API_TOKEN = 'env-token';

  const result = resolveTelemetry(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      mode: 'direct',
      configSource: { otlpEndpoint: 'grpc://code:443', apiToken: 'code-token' },
      envPrefix: 'OBS_',
      logger,
    },
    { logger }
  );

  assertEqual((result.metrics as any).otel.url, 'grpc://code:443');
  assertEqual((result.metrics as any).otel.headers, { Authorization: 'Api-Token code-token' });

  clearObsEnv();
});

test('loader: explicit missing config file throws a clear error', () => {
  clearObsEnv();
  assertThrows(
    () =>
      resolveTelemetry(
        {
          serviceName: 'svc',
          vendor: 'prometheus',
          configFile: '/tmp/missing-metrics-router.config.yaml',
          configSource: {},
          logger,
        },
        { logger }
      ),
    'no such file or directory'
  );
  clearObsEnv();
});
