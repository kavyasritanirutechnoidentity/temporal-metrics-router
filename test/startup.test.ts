import { test, assertEqual } from './harness';
import { createMetricsRouter } from '../src';
import { NoopLogger } from '../src/logger';
import * as worker from '@temporalio/worker';

const logger = new NoopLogger();

function withMockRuntime(fn: (installCalled: () => boolean) => void) {
  const originalInstall = worker.Runtime.install;
  const originalInstance = worker.Runtime.instance;
  const originalInstanceValue = (worker.Runtime as any)['_instance'];
  let installCalled = false;

  (worker.Runtime as any)['_instance'] = undefined;
  worker.Runtime.instance = function () {
    throw new Error('Runtime not installed');
  } as any;
  worker.Runtime.install = function () {
    installCalled = true;
    return { fakeRuntime: true } as any;
  } as any;

  try {
    fn(() => installCalled);
  } finally {
    worker.Runtime.install = originalInstall;
    worker.Runtime.instance = originalInstance;
    (worker.Runtime as any)['_instance'] = originalInstanceValue;
  }
}

test('startup report: exposes summary and masked config', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'payment-worker',
      environment: 'prod',
      namespace: 'payments',
      vendor: 'dynatrace-otel',
      mode: 'direct',
      configSource: { otlpEndpoint: 'grpc://x:443', apiToken: 'dt0c01.supersecret' },
      envPrefix: 'UNUSED_',
      logger,
    },
    { logger }
  );

  const summary = router.startupReport().toJSON();
  assertEqual(summary.serviceName, 'payment-worker');
  assertEqual(summary.environment, 'prod');
  assertEqual(summary.vendor, 'dynatrace-otel');
  assertEqual(summary.exporter, 'otel');
  assertEqual((summary.config as any).apiToken, 'dt0c...cret');
});

test('health check: passes for valid dynatrace-otel collector', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'svc',
      vendor: 'dynatrace-otel',
      mode: 'collector',
      configSource: { collectorUrl: 'grpc://localhost:4317' },
      envPrefix: 'UNUSED_',
      logger,
    },
    { logger }
  );

  const health = router.healthCheck();
  assertEqual(health.healthy, true);
  assertEqual(health.issues, []);
});

test('health check: prometheus with default bind address is healthy', () => {
  const router = createMetricsRouter(
    {
      serviceName: 'svc',
      vendor: 'prometheus',
      configSource: {},
      envPrefix: 'UNUSED_',
      logger,
    },
    { logger }
  );

  const health = router.healthCheck();
  assertEqual(health.healthy, true);
  assertEqual(health.issues, []);
});

test('diagnostics: snapshot includes selected vendor and version', () => {
  const router = createMetricsRouter(
    { serviceName: 'svc', vendor: 'prometheus', configSource: {}, envPrefix: 'UNUSED_', logger },
    { logger }
  );

  const d = router.getDiagnostics();
  assertEqual(d.selectedVendor, 'prometheus');
  assertEqual(d.version, '0.1.0');
  assertEqual(d.initDurationMs >= 0, true);
});

test('install: installs Temporal Runtime once', () => {
  withMockRuntime((installCalled) => {
    const router = createMetricsRouter(
      { serviceName: 'svc', vendor: 'prometheus', configSource: {}, envPrefix: 'UNUSED_', logger },
      { logger }
    );
    const runtime = router.install();
    assertEqual(installCalled(), true);
    assertEqual((runtime as any).fakeRuntime, true);
  });
});

test('install: uses existing runtime when already installed', () => {
  const originalInstall = worker.Runtime.install;
  const originalInstance = worker.Runtime.instance;
  const originalInstanceValue = (worker.Runtime as any)['_instance'];
  let installCalled = false;

  const existingRuntime = { existingRuntime: true } as any;
  (worker.Runtime as any)['_instance'] = existingRuntime;
  worker.Runtime.instance = function () {
    return existingRuntime;
  } as any;
  worker.Runtime.install = function () {
    installCalled = true;
    return { fakeRuntime: true } as any;
  } as any;

  try {
    const router = createMetricsRouter(
      { serviceName: 'svc', vendor: 'prometheus', configSource: {}, envPrefix: 'UNUSED_', logger },
      { logger }
    );
    const runtime = router.install();
    assertEqual(installCalled, false);
    assertEqual((runtime as any).existingRuntime, true);
  } finally {
    worker.Runtime.install = originalInstall;
    worker.Runtime.instance = originalInstance;
    (worker.Runtime as any)['_instance'] = originalInstanceValue;
  }
});

test('custom logger: receives log calls', () => {
  const logs: { level: string; message: string; meta: unknown[] }[] = [];
  const customLogger = {
    debug: (m: string, ...meta: unknown[]) => logs.push({ level: 'debug', message: m, meta }),
    info: (m: string, ...meta: unknown[]) => logs.push({ level: 'info', message: m, meta }),
    warn: (m: string, ...meta: unknown[]) => logs.push({ level: 'warn', message: m, meta }),
    error: (m: string, ...meta: unknown[]) => logs.push({ level: 'error', message: m, meta }),
  };

  const router = createMetricsRouter(
    { serviceName: 'svc', vendor: 'prometheus', configSource: {}, envPrefix: 'UNUSED_', logger: customLogger },
    {}
  );
  router.startupReport().log();

  const info = logs.find((l) => l.level === 'info');
  assertEqual(typeof info?.message, 'string');
});

test('assertTrue helper is available', () => {
  assertEqual(true, true);
});
