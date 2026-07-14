import { test, assertEqual, runAll } from './harness';
import { loadFromEnv } from '../src/env';
import { generateCollectorConfig } from '../src/sidecar/generateCollectorConfig';

test('loadFromEnv: parses OBS_EXTRA_HEADERS into a header map', () => {
  process.env.OBS_EXTRA_HEADERS = 'team=payments,region=us-east-1';
  const creds = loadFromEnv();
  assertEqual(creds.headers, { team: 'payments', region: 'us-east-1' });
  delete process.env.OBS_EXTRA_HEADERS;
});

test('loadFromEnv: leaves headers undefined when var is unset', () => {
  delete process.env.OBS_EXTRA_HEADERS;
  const creds = loadFromEnv();
  assertEqual(creds.headers, undefined);
});

test('loadFromEnv: reads all documented vars', () => {
  process.env.OBS_OTLP_ENDPOINT = 'grpc://x:443';
  process.env.OBS_API_TOKEN = 'tok';
  process.env.OBS_PROMETHEUS_BIND = '0.0.0.0:9999';
  process.env.OBS_COLLECTOR_URL = 'grpc://localhost:4317';

  const creds = loadFromEnv();
  assertEqual(creds.otlpEndpoint, 'grpc://x:443');
  assertEqual(creds.apiToken, 'tok');
  assertEqual(creds.prometheusBindAddress, '0.0.0.0:9999');
  assertEqual(creds.collectorUrl, 'grpc://localhost:4317');

  delete process.env.OBS_OTLP_ENDPOINT;
  delete process.env.OBS_API_TOKEN;
  delete process.env.OBS_PROMETHEUS_BIND;
  delete process.env.OBS_COLLECTOR_URL;
});

test('generateCollectorConfig: dynatrace-otel produces an otlphttp exporter with the token header', () => {
  const yaml = generateCollectorConfig(
    { serviceName: 's', vendor: 'dynatrace-otel', mode: 'sidecar' } as any,
    { otlpEndpoint: 'abc123.live.dynatrace.com/api/v2/otlp', apiToken: 'dt0c01.xyz' }
  );
  if (!yaml.includes('otlphttp/dynatrace')) throw new Error('missing dynatrace exporter block');
  if (!yaml.includes('Api-Token dt0c01.xyz')) throw new Error('missing api token header');
  if (!yaml.includes('receivers:') || !yaml.includes('0.0.0.0:4317')) {
    throw new Error('missing otlp grpc receiver');
  }
});

test('generateCollectorConfig: sumologic-otel produces an otlphttp exporter block', () => {
  const yaml = generateCollectorConfig(
    { serviceName: 's', vendor: 'sumologic-otel', mode: 'sidecar' } as any,
    { otlpEndpoint: 'https://collectors.sumologic.com/receiver/v1/otlp/abc' }
  );
  if (!yaml.includes('otlphttp/sumologic')) throw new Error('missing sumologic otlphttp exporter block');
  if (!yaml.includes('collectors.sumologic.com')) throw new Error('missing sumologic endpoint');
});

test('generateCollectorConfig: pipeline exporters list matches the chosen vendor', () => {
  const yaml = generateCollectorConfig(
    { serviceName: 's', vendor: 'dynatrace-oneagent', mode: 'sidecar' } as any,
    {}
  );
  if (!yaml.includes('exporters: [otlphttp/oneagent]')) {
    throw new Error('pipeline does not reference the oneagent exporter');
  }
});

runAll();
