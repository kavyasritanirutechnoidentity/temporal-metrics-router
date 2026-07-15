import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

async function main() {
  const router = attachMetricsRouter({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'prometheus',
    configSource: { prometheusBindAddress: '0.0.0.0:9464' },
  });

  router.install();
  router.startupReport().log();
  // Metrics are now scrapable at http://localhost:9464/metrics.
  // Point your Prometheus server's scrape_configs at this worker's host:9464.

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
