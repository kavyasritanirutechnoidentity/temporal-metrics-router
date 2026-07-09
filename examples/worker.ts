import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '../src';

// This is the quickstart shown in the README. For runnable, vendor-specific
// examples (with docker-compose where a sidecar Collector is needed), see
// the dynatrace-otel/, dynatrace-oneagent/, sumologic-otel/, and prometheus/
// subfolders in this examples/ directory.
async function main() {
  const router = attachMetricsRouter({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'dynatrace-otel', // 'prometheus' | 'sumologic-otel' | 'dynatrace-otel' | 'dynatrace-oneagent'
    mode: 'collector', // 'direct' | 'collector' | 'sidecar'
    configSource: 'env',
  });

  // IMPORTANT: telemetry is process-global on the Runtime, and must be
  // installed BEFORE the first Worker.create() call in the process.
  router.install();
  router.startupReport().log();

  const worker = await Worker.create({
    workflowsPath: require.resolve('./workflows'),
    taskQueue: 'payment-tasks',
  });

  await worker.run();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
