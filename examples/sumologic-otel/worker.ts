import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

// Sumo Logic has no public direct-OTLP ingest, so this always routes through
// a local Collector (see docker-compose.yml in this folder).
async function main() {
  const router = attachMetricsRouter({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'sumologic-otel',
    mode: 'collector',
    configSource: 'env',
  });

  router.install();
  router.startupReport().log();

  const worker = await Worker.create({
    workflowsPath: require.resolve('../../examples/workflows'),
    taskQueue: 'payment-tasks',
  });
  await worker.run();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
