import { test, assertThrows } from './harness';
import { resolveTelemetry } from '../src';
import { NoopLogger } from '../src/logger';

const logger = new NoopLogger();
const base = { envPrefix: 'UNUSED_', logger };

test('validation: missing serviceName', () => {
  assertThrows(
    () => resolveTelemetry({ serviceName: '', vendor: 'prometheus', configSource: {}, ...base }, { logger }),
    'serviceName is required'
  );
});

test('validation: missing vendor', () => {
  assertThrows(
    () => resolveTelemetry({ serviceName: 'svc', vendor: '', configSource: {}, ...base }, { logger }),
    'vendor is required'
  );
});

test('validation: invalid endpoint protocol', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        {
          serviceName: 'svc',
          vendor: 'dynatrace-otel',
          mode: 'direct',
          configSource: { otlpEndpoint: 'ftp://x' },
          ...base,
        },
        { logger }
      ),
    'endpoint must start with grpc://, http://, or https://'
  );
});

test('validation: invalid exportInterval format', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'prometheus', exportInterval: '30', configSource: {}, ...base },
        { logger }
      ),
    'exportInterval must be a duration string'
  );
});

test('validation: metricPrefix must end with underscore', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'prometheus', metricPrefix: 'custom', configSource: {}, ...base },
        { logger }
      ),
    'metricPrefix must end with an underscore'
  );
});

test('validation: mode must be valid', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'prometheus', mode: 'invalid' as any, configSource: {}, ...base },
        { logger }
      ),
    'Invalid option'
  );
});

test('validation: missing dynatrace api token in direct mode', () => {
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

test('validation: sumologic direct mode is unsupported', () => {
  assertThrows(
    () =>
      resolveTelemetry(
        { serviceName: 'svc', vendor: 'sumologic-otel', mode: 'direct', configSource: {}, ...base },
        { logger }
      ),
    'does not support mode'
  );
});
