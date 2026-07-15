# @kavyasritaniru/metrics-router

A production-ready, vendor-agnostic metrics router for the Temporal TypeScript SDK. It turns a single declarative configuration into the `TelemetryOptions` that `Runtime.install()` expects, then pushes or scrapes metrics to Prometheus, Dynatrace, Sumo Logic, or any custom backend you register.

## The problem it solves

Temporal's telemetry is configured through `Runtime.install()` with a vendor-specific `TelemetryOptions.metrics` shape. Every team ends up writing brittle, vendor-specific config for Prometheus bind addresses, OTLP headers, Dynatrace API tokens, OTel Collector YAML, and so on.

This library removes that plumbing:

```ts
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

const router = attachMetricsRouter({
  serviceName: 'payment-worker',
  environment: 'prod',
  namespace: 'payments',
  vendor: 'dynatrace-otel',
  mode: 'collector',
  configSource: 'env', // reads OBS_* env vars
});

router.install();             // must run before Worker.create()
router.startupReport().log(); // logs resolved config with secrets masked
```

If you switch vendors, only the `vendor` and env vars change. Worker code stays the same.

## Architecture overview

```mermaid
flowchart LR
    A[Worker code] --> B[attachMetricsRouter]
    B --> C[Config Loader]
    C --> D[Vendor Registry]
    D --> E[Vendor Plugin]
    E --> F[TelemetryOptions]
    F --> G[Runtime.install]
    G --> H[Metrics backend]
    B --> I[Diagnostics & Startup Report]
    B --> J[Collector YAML generator]
```

- **Config Loader** merges code, `.env`, JSON/YAML files, and environment variables with strict precedence.
- **Vendor Registry** maps `vendor: string` to a `MetricsVendor` plugin. Built-in vendors are registered automatically; external packages can register their own.
- **Validator** (Zod) validates endpoints, prefixes, export intervals, and required credentials.
- **Logger** is injectable (Pino, Winston, Console, Noop) for structured logging.
- **Diagnostics** exposes initialization time, configuration load time, selected vendor, plugin count, and validation failures.
- **Startup Report** gives a human-readable summary with secrets masked.
- **Health Check** returns a non-throwing validation status for readiness probes.

## Installation

```bash
pnpm add @kavyasritaniru/metrics-router
# or
npm install @kavyasritaniru/metrics-router
```

Requires `@temporalio/worker >= 1.9.0` as a peer dependency.

## Quick start

```ts
import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavyasritaniru/metrics-router';

const router = attachMetricsRouter({
  serviceName: 'payment-worker',
  environment: 'prod',
  namespace: 'payments',
  vendor: 'dynatrace-otel',
  mode: 'collector',
  configSource: 'env',
});

router.install();
router.startupReport().log();

const worker = await Worker.create({
  workflowsPath: require.resolve('./workflows'),
  taskQueue: 'payment-tasks',
});
await worker.run();
```

> **Important:** `router.install()` must be called before `Worker.create()`. Temporal's telemetry is process-global and configured once on the Runtime.

## Configuration sources

Precedence (highest to lowest):

1. Code (`configSource` object, `serviceName`, `vendor`, etc.)
2. Environment variables (`OBS_*` by default, prefix configurable)
3. `.env` file (when `dotenv: true` or `dotenv: '/path/to/.env'`)
4. Config file (`metrics-router.config.{yaml,yml,json}` or explicit `configFile`)
5. Defaults (`metricPrefix: 'temporal_'`, `exportInterval: '30s'`, `mode: 'collector'`)

Example config file (`metrics-router.config.yaml`):

```yaml
serviceName: payment-worker
environment: prod
namespace: payments
vendor: dynatrace-otel
mode: collector
metricPrefix: temporal_
exportInterval: 30s
credentials:
  otlpEndpoint: https://abc.live.dynatrace.com/api/v2/otlp
  apiToken: ${DT_API_TOKEN}
```

Example `.env`:

```bash
OBS_OTLP_ENDPOINT=https://abc.live.dynatrace.com/api/v2/otlp
OBS_API_TOKEN=dt0c01.abc
OBS_EXTRA_HEADERS=team=payments,region=us-east-1
```

## Environment variables

| Variable | Used for | Default |
|---|---|---|
| `OBS_OTLP_ENDPOINT` | Dynatrace direct endpoint / Sumo Logic OTLP/HTTP source | — |
| `OBS_API_TOKEN` | Dynatrace API token | — |
| `OBS_EXTRA_HEADERS` | Additional headers as `key1=val1,key2=val2` | — |
| `OBS_PROMETHEUS_BIND` | Prometheus scrape address | `0.0.0.0:9464` |
| `OBS_COLLECTOR_URL` | Local OTel Collector gRPC address | `grpc://localhost:4317` |
| `OBS_VENDOR` | Vendor name | — |
| `OBS_SERVICE_NAME` | `service.name` | — |
| `OBS_ENVIRONMENT` | `environment` tag | — |
| `OBS_NAMESPACE` | `app_namespace` tag | — |
| `OBS_METRIC_PREFIX` | Metric prefix | `temporal_` |
| `OBS_EXPORT_INTERVAL` | OTLP push interval | `30s` |

Use `envPrefix: 'MR_'` to switch to `MR_OTLP_ENDPOINT`, etc.

## Vendor support matrix

| Vendor | `direct` | `collector` | `sidecar` | Notes |
|---|---|---|---|---|
| `prometheus` | — | — | — | Pull-based; `mode` ignored |
| `sumologic-otel` | ❌ | ✅ | ✅ | Always routes through a Collector |
| `dynatrace-otel` | ✅ | ✅ | ✅ | `collector` recommended for SaaS |
| `dynatrace-oneagent` | ❌ | ❌ | ✅ | Requires `sidecar` due to gRPC vs HTTP mismatch |

## Plugin architecture

You can register a custom vendor without modifying the core library:

```ts
import { attachMetricsRouter, registerVendor, MetricsVendor } from '@kavyasritaniru/metrics-router';

class DatadogVendor implements MetricsVendor {
  readonly name = 'datadog';
  readonly supportedModes = ['direct', 'collector', 'sidecar'] as const;

  resolve({ config }) {
    return {
      otel: {
        url: config.otlpEndpoint ?? 'grpc://localhost:4317',
        headers: { 'dd-api-key': config.apiToken ?? '' },
        metricsExportInterval: config.exportInterval,
      },
    };
  }

  generateCollectorConfig({ config }) {
    return `exporters:\n  datadog:\n    api:\n      key: ${config.apiToken}`;
  }
}

registerVendor(new DatadogVendor());

const router = attachMetricsRouter({
  serviceName: 'svc',
  vendor: 'datadog',
  mode: 'direct',
  configSource: { otlpEndpoint: 'https://example.com', apiToken: 'dd-key' },
});
```

Or pass plugins inline:

```ts
attachMetricsRouter({
  serviceName: 'svc',
  vendor: 'datadog',
  plugins: [{ name: 'datadog', vendor: new DatadogVendor() }],
});
```

## Sidecar Collector config

For `mode: 'sidecar'` the router generates a ready-to-mount `otel-collector-config.yaml`:

```ts
const router = attachMetricsRouter({
  serviceName: 'svc',
  vendor: 'dynatrace-otel',
  mode: 'sidecar',
  configSource: 'env',
});

console.log(router.collectorConfigYaml);
```

Or use the CLI:

```bash
npx generate-collector-config --vendor dynatrace-otel --out collector.yaml --service-name payment-worker
npx generate-collector-config --vendor sumologic-otel --out collector.yaml --service-name payment-worker
```

## Diagnostics and health

```ts
const router = attachMetricsRouter({ /* ... */ });

router.startupReport().log();
console.log(router.getDiagnostics());
console.log(router.healthCheck());
```

`healthCheck()` returns `{ healthy: boolean, issues: string[] }` without throwing, so it is safe for readiness probes.

## Logging

Pass a custom logger compatible with the `Logger` interface:

```ts
import { attachMetricsRouter, Logger } from '@kavyasritaniru/metrics-router';
import pino from 'pino';

const logger: Logger = pino();

const router = attachMetricsRouter({
  /* ... */
  logger,
});
```

## Error handling

All errors thrown by the library extend `MetricsRouterError`:

- `InvalidVendorError` — unknown vendor or missing from registry
- `ConfigurationError` — invalid mode, missing config, unsupported sidecar
- `AuthenticationError` — missing endpoint/token in direct mode
- `ValidationError` — Zod schema validation failure
- `RegistrationError` — duplicate vendor name

## Runnable examples

- `examples/prometheus/worker.ts`
- `examples/dynatrace-otel/worker.ts`
- `examples/sumologic-otel/worker.ts`
- `examples/dynatrace-oneagent/worker.ts`

## Tests

```bash
pnpm test
```

## CI/CD

See `.github/workflows/ci.yml` for lint, test, and build. See `.github/workflows/release.yml` for semantic-release and npm publishing.

## What this library does not do

- Metrics only — no traces or logs.
- No vendor SDKs bundled — routes through standard OTel Collector or Prometheus scraping.
- No connectivity checks at runtime — verify Collector or Prometheus status separately.

## License

MIT
