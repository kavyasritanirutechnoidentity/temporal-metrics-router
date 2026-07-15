import { test, assertThrows } from './harness';
import { createMetricsRouter } from '../src';
import { NoopLogger } from '../src/logger';

const logger = new NoopLogger();
const base = { envPrefix: 'UNUSED_', logger, mode: 'sidecar' as const };

test('sidecar: dynatrace-otel generates yaml', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      configSource: { otlpEndpoint: 'https://abc.live.dynatrace.com/api/v2/otlp', apiToken: 'dt0c01.x' },
      ...base,
    },
    { logger }
  );
  const yaml = router.collectorConfigYaml!;
  if (!yaml.includes('otlphttp/dynatrace')) throw new Error('missing dynatrace exporter block');
  if (!yaml.includes('Api-Token dt0c01.x')) throw new Error('missing api token');
  if (!yaml.includes('receivers:')) throw new Error('missing receivers');
});

test('sidecar: sumologic-otel generates yaml', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'svc',
      vendor: 'sumologic-otel',
      configSource: { otlpEndpoint: 'https://collectors.sumologic.com/receiver/v1/otlp/abc' },
      ...base,
    },
    { logger }
  );
  const yaml = router.collectorConfigYaml!;
  if (!yaml.includes('otlphttp/sumologic')) throw new Error('missing sumologic exporter block');
  if (!yaml.includes('collectors.sumologic.com')) throw new Error('missing sumologic endpoint');
});

test('sidecar: dynatrace-oneagent generates yaml', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-oneagent',
      configSource: {},
      ...base,
    },
    { logger }
  );
  const yaml = router.collectorConfigYaml!;
  if (!yaml.includes('otlphttp/oneagent')) throw new Error('missing oneagent exporter block');
  if (!yaml.includes('http://localhost:14499/otlp')) throw new Error('missing oneagent endpoint');
});

test('sidecar: prometheus has no sidecar generator', () => {
  assertThrows(
    () => createMetricsRouter({ serviceName: 'svc', vendor: 'prometheus', configSource: {}, ...base }, { logger }),
    'does not provide a sidecar Collector configuration generator'
  );
});
