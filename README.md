# temporal-metrics-router

Vendor-agnostic metrics wiring for Temporal TypeScript SDK workers. One config
shape, four backends: Prometheus, Sumo Logic (via OTel), Dynatrace (via OTel
Collector or OTLP direct), Dynatrace OneAgent.

## Why this exists

Temporal's Core SDK only understands two metrics exporter shapes on
`Runtime.install()`:

```ts
telemetryOptions: { metrics: { prometheus: { bindAddress } } }
telemetryOptions: { metrics: { otel: { url, headers, metricsExportInterval } } }
```

Every vendor here gets mapped down to one of those two shapes, so you don't
have to hand-write the OTLP plumbing (or headers, or collector configs) for
each backend separately.

## ⚠️ Correction from a common pattern

You cannot spread telemetry config into `Worker.create()` — metrics are
process-global and live on the `Runtime`, configured once via
`Runtime.install()` **before** the first `Worker.create()` call. This library
mirrors that constraint:

```ts
const router = attachMetricsRouter({ ... });
router.install();              // must run first
const worker = await Worker.create({ ... }); // no telemetry options here
```

## Usage

```ts
import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from 'temporal-metrics-router';

const router = attachMetricsRouter({
  serviceName: 'payment-worker',
  environment: 'prod',
  namespace: 'payments',
  vendor: 'dynatrace-otel',   // 'prometheus' | 'sumologic-otel' | 'dynatrace-otel' | 'dynatrace-oneagent'
  mode: 'collector',          // 'direct' | 'collector' | 'sidecar'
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

## Vendor support matrix

| Vendor              | `direct` | `collector` | `sidecar` | Notes |
|----------------------|:---:|:---:|:---:|---|
| `prometheus`          | —   | —   | —   | Always pull-based; `mode` is ignored |
| `sumologic-otel`      | ❌  | ✅  | ✅  | Sumo Logic has no public direct OTLP ingest — always routes via a Collector |
| `dynatrace-otel`      | ✅  | ✅  | ✅  | `direct` pushes straight to your Dynatrace environment's OTLP endpoint |
| `dynatrace-oneagent`  | ❌  | ❌  | ✅  | Requires `sidecar` — see protocol caveat below |

### Dynatrace OneAgent caveat

Temporal's built-in OTel exporter speaks **OTLP/gRPC only**. OneAgent's local
ingest listener is documented as an **HTTP** endpoint (commonly
`http://localhost:14499/otlp`). Because of that mismatch, `dynatrace-oneagent`
requires `mode: 'sidecar'`: a local Collector receives gRPC from the worker
and re-exports as HTTP to OneAgent. Verify the exact port/path against the
OneAgent version you have installed — it isn't guaranteed stable across
releases.

## Environment variables (`configSource: 'env'`)

| Var | Used by | Meaning |
|---|---|---|
| `OBS_OTLP_ENDPOINT` | `dynatrace-otel` (direct) | gRPC OTLP endpoint, e.g. `grpc://<env-id>.live.dynatrace.com:443` |
| `OBS_API_TOKEN` | `dynatrace-otel` (direct) | Sent as `Authorization: Api-Token <value>` |
| `OBS_EXTRA_HEADERS` | any otel vendor | `key1=value1,key2=value2` |
| `OBS_PROMETHEUS_BIND` | `prometheus` | Scrape bind address, default `0.0.0.0:9464` |
| `OBS_COLLECTOR_URL` | `collector` / `sidecar` modes | Local collector's OTLP listener, default `grpc://localhost:4317` |

You can bypass env entirely by passing `configSource: { otlpEndpoint, apiToken, headers, prometheusBindAddress, collectorUrl }` directly.

## Sidecar mode

When `mode: 'sidecar'`, the handle includes a generated Collector config:

```ts
const router = attachMetricsRouter({ vendor: 'sumologic-otel', mode: 'sidecar', ... });
console.log(router.collectorConfigYaml);
```

Or generate it to a file up front, via the bundled CLI:

```bash
OBS_OTLP_ENDPOINT=<sumo-http-source-url> \
  npx generate-collector-config --vendor sumologic-otel --out otel-collector-config.yaml
```

Write that to `otel-collector-config.yaml` and mount it into a sidecar
container (`otel/opentelemetry-collector-contrib` or similar) running
alongside your worker. The worker pushes to `localhost:4317`; the Collector
holds the real vendor credentials, keeping secrets out of the worker process.

## Runnable examples

Each vendor has a self-contained example under `examples/`:

- `examples/prometheus/worker.ts` — pull-based, no collector
- `examples/dynatrace-otel/worker.ts` — direct OTLP push to Dynatrace
- `examples/dynatrace-oneagent/worker.ts` — sidecar-routed to OneAgent's local listener
- `examples/sumologic-otel/worker.ts` + `docker-compose.yml` — sidecar-routed to Sumo Logic

## Tests

Zero-dependency test runner (no jest install required):

```bash
npm test
```

Covers: default/overridden config per vendor, the `direct`/`collector`/`sidecar`
mode constraints (e.g. Sumo Logic rejecting `direct`, OneAgent requiring
`sidecar`), env var parsing, and the generated Collector YAML's structure.

**Treat the generated exporter blocks as a starting point** — cross-check
exporter names and fields (`otlphttp/dynatrace`, `sumologic`, etc.) against
the Collector Contrib version you actually deploy, since those change
between releases.

## What this library deliberately does not do

- No traces, no logs — metrics only, per your requirements.
- No vendor SDKs bundled — everything routes through the standard OTel
  Collector ecosystem or Prometheus scraping, both of which Temporal's Core
  SDK supports natively.
- No auto-detection of "is this endpoint actually reachable" — that's a
  runtime concern, not a config-resolution one; check your Collector /
  Prometheus target status the normal way.
