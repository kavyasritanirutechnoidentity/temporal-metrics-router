import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

// dynatrace-oneagent always requires mode: 'sidecar' — see README for the
// gRPC-vs-HTTP protocol reason. Generate the collector config first:
//   npx generate-collector-config --vendor dynatrace-oneagent \
//     --out examples/dynatrace-oneagent/otel-collector-config.yaml
async function main() {
  const router = attachMetricsRouter({
    serviceName: 'payment-worker',
    environment: 'prod',
    namespace: 'payments',
    vendor: 'dynatrace-oneagent',
    mode: 'sidecar',
    configSource: { collectorUrl: 'grpc://localhost:4317' },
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
