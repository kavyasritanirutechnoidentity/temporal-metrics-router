import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

// Requires env vars (see ../../README.md):
//   OBS_OTLP_ENDPOINT=grpc://<your-environment-id>.live.dynatrace.com:443
//   OBS_API_TOKEN=dt0c01....
async function main() {
  const router = attachMetricsRouter({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'dynatrace-otel',
    mode: 'collector', // pushes to local OTel Collector which forwards to Dynatrace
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
