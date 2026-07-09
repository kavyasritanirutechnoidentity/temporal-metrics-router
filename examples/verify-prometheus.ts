import http from 'http';
import { attachMetricsRouter } from '../src';

async function fetchMetrics(): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.get('http://localhost:9464/metrics', (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body: data }));
    });
    req.on('error', reject);
    req.setTimeout(2000, () => reject(new Error('Request timed out')));
  });
}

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

  // Give the Prometheus scrape endpoint a moment to start.
  await new Promise((resolve) => setTimeout(resolve, 1500));

  console.log('\n--- Prometheus metrics output ---');
  const { status, body } = await fetchMetrics();
  console.log(`HTTP status: ${status}`);
  console.log(`Body length: ${body.length} chars`);
  console.log(body.split('\n').slice(0, 30).join('\n') || '(empty body — metrics appear once a Temporal worker is running)');
  console.log('--- end ---\n');

  console.log('Demo successful: metrics endpoint responded.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
