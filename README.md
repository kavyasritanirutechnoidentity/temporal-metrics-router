# @kavya/metrics-router

A TypeScript library that connects Temporal SDK worker metrics to your observability backend — Prometheus, Dynatrace, or Sumo Logic — with a single function call.

## The problem it solves

Temporal's SDK has its own internal telemetry API (`Runtime.install()`). It doesn't plug into OpenTelemetry directly. So every team that wants to send Temporal worker metrics to Prometheus or Dynatrace has to manually figure out the right config format, write vendor-specific headers, set up an OTel Collector, and generate the YAML — all that plumbing themselves.

This library removes that plumbing. You call `attachMetricsRouter`, pass the vendor name, set two env vars, and it handles everything underneath.

## Key benefit

If you switch from Dynatrace to Prometheus, **the worker code doesn't change**. Just update the env vars and restart. No code deployment needed.

## Usage

```ts
import { Worker } from '@temporalio/worker';
import { attachMetricsRouter } from '@kavya/metrics-router';

const router = attachMetricsRouter({
  serviceName: 'payment-worker',
  environment: 'prod',
  namespace: 'payments',
  vendor: 'dynatrace-otel',   // 'prometheus' | 'sumologic-otel' | 'dynatrace-otel' | 'dynatrace-oneagent'
  mode: 'collector',          // 'direct' | 'collector' | 'sidecar'
  configSource: 'env',        // reads OBS_* env vars
});

router.install();             // must run before Worker.create()
router.startupReport().log(); // logs the resolved config

const worker = await Worker.create({
  workflowsPath: require.resolve('./workflows'),
  taskQueue: 'payment-tasks',
});
await worker.run();
```

> **Important:** `router.install()` must be called before `Worker.create()`. Temporal's telemetry is process-global and configured once on the Runtime.

## How it works internally

```
Your worker code
      ↓
attachMetricsRouter({ vendor: 'dynatrace-otel' })
      ↓  ← translates your config into Temporal's internal TelemetryOptions format
Runtime.install(telemetryOptions)
      ↓
Temporal worker emits metrics
      ↓
Prometheus / Dynatrace / Sumo Logic
```

For Prometheus, the worker opens a scrape endpoint at `:9464` and Prometheus pulls from it. For Dynatrace and Sumo Logic, the worker pushes gRPC to a local OTel Collector which forwards HTTP to the vendor. The library generates the Collector config YAML automatically.

## Endpoints and data flow

| Vendor | Where metrics come from | Where metrics go | Required env var |
|---|---|---|---|
| `prometheus` | Worker exposes a scrape endpoint | `http://<worker-host>:9464/metrics` | `OBS_PROMETHEUS_BIND` (default `0.0.0.0:9464`) |
| `dynatrace-otel` (direct) | Worker pushes OTLP/gRPC directly | `OBS_OTLP_ENDPOINT` (e.g. `https://<env-id>.live.dynatrace.com/api/v2/otlp`) | `OBS_OTLP_ENDPOINT`, `OBS_API_TOKEN` |
| `dynatrace-otel` (collector / sidecar) | Worker pushes OTLP/gRPC to local Collector | `OBS_COLLECTOR_URL` → Collector → Dynatrace OTLP endpoint | `OBS_COLLECTOR_URL`, `OBS_OTLP_ENDPOINT`, `OBS_API_TOKEN` |
| `sumologic-otel` (collector / sidecar) | Worker pushes OTLP/gRPC to local Collector | `OBS_COLLECTOR_URL` → Collector → Sumo Logic OTLP/HTTP Source URL | `OBS_COLLECTOR_URL`, `OBS_OTLP_ENDPOINT` |

- `OBS_OTLP_ENDPOINT` for **Dynatrace** is your tenant's OTLP endpoint.
- `OBS_OTLP_ENDPOINT` for **Sumo Logic** is the **OTLP/HTTP Source** URL copied from the Sumo Logic UI (`https://<endpoint>.sumologic.com/receiver/v1/otlp/<token>`). This is different from the HTTP Logs & Metrics source — it must be an OTLP/HTTP source so metrics are indexed in Metrics Explorer.
- `OBS_COLLECTOR_URL` is the local OTel Collector gRPC address the worker talks to. It almost always defaults to `grpc://localhost:4317`.

## Vendor support matrix

| Vendor              | `direct` | `collector` | `sidecar` | Notes |
|----------------------|:---:|:---:|:---:|---|
| `prometheus`          | —   | —   | —   | Always pull-based; `mode` is ignored |
| `sumologic-otel`      | ❌  | ✅  | ✅  | Always routes via a Collector |
| `dynatrace-otel`      | ✅  | ✅  | ✅  | `collector` mode recommended for SaaS environments |
| `dynatrace-oneagent`  | ❌  | ❌  | ✅  | Requires `sidecar` due to gRPC vs HTTP protocol mismatch |

## Environment variables

| Variable | Used for | Default |
|---|---|---|
| `OBS_OTLP_ENDPOINT` | Dynatrace direct endpoint | — |
| `OBS_API_TOKEN` | Dynatrace API token (`dt0c01.*`) | — |
| `OBS_EXTRA_HEADERS` | Additional headers as `key1=val1,key2=val2` | — |
| `OBS_PROMETHEUS_BIND` | Prometheus scrape address | `0.0.0.0:9464` |
| `OBS_COLLECTOR_URL` | Local OTel Collector gRPC address | `grpc://localhost:4317` |

You can also pass credentials directly instead of using env vars:
```ts
configSource: { otlpEndpoint: '...', apiToken: '...' }
```

## Running with Dynatrace (collector mode)

**Step 1 — Set env vars:**
```bash
export OBS_COLLECTOR_URL="grpc://localhost:4317"
export OBS_OTLP_ENDPOINT="https://<env-id>.live.dynatrace.com/api/v2/otlp"
export OBS_API_TOKEN="dt0c01...."
```

**Step 2 — Generate and start the OTel Collector:**
```bash
pnpm ts-node src/bin/generate-collector-config.ts --vendor dynatrace-otel --out collector.yaml

docker run -d --name otel-collector --network host \
  -v $(pwd)/collector.yaml:/etc/otelcol-contrib/config.yaml \
  otel/opentelemetry-collector-contrib:latest
```

**Step 3 — Run the worker:**
```bash
pnpm ts-node examples/dynatrace-otel/worker.ts
```

## Running with Sumo Logic

**Step 1 — Create an OTLP/HTTP Source in Sumo Logic:**
1. Go to **Manage Data → Collection**
2. Add a **Hosted Collector** (e.g. `temporal-metric-router-test`)
3. Add an **OTLP/HTTP** source (not HTTP Logs & Metrics)
4. Copy the source URL — it looks like `https://<endpoint>.sumologic.com/receiver/v1/otlp/<token>`

**Step 2 — Set env vars:**
```bash
export OBS_COLLECTOR_URL="grpc://localhost:4317"
export OBS_OTLP_ENDPOINT="https://<endpoint>.sumologic.com/receiver/v1/otlp/<token>"
```

**Step 3 — Generate and start the OTel Collector:**
```bash
pnpm ts-node src/bin/generate-collector-config.ts --vendor sumologic-otel --out collector.yaml

docker run -d --name otel-collector --network host \
  -v $(pwd)/collector.yaml:/etc/otelcol-contrib/config.yaml \
  otel/opentelemetry-collector-contrib:latest
```

**Step 4 — Run the worker:**
```bash
pnpm ts-node examples/sumologic-otel/worker.ts
```

**Step 5 — Verify in Sumo Logic:**
Go to **Metrics → Metrics Explorer**, search for `temporal_num_pollers`, set the time range to **Last 15 minutes**, and click **Run**.

## Running with Prometheus

```bash
pnpm ts-node examples/prometheus/worker.ts
# metrics available at http://localhost:9464/metrics
```

## Generate Collector config via CLI

```bash
pnpm ts-node src/bin/generate-collector-config.ts --vendor dynatrace-otel --out collector.yaml
pnpm ts-node src/bin/generate-collector-config.ts --vendor sumologic-otel --out collector.yaml
```

## Runnable examples

- `examples/prometheus/worker.ts` — Prometheus pull-based
- `examples/dynatrace-otel/worker.ts` — Dynatrace via OTel Collector
- `examples/sumologic-otel/worker.ts` — Sumo Logic via OTel Collector

## Tests

```bash
pnpm test
```

## What this library does not do

- No traces or logs — metrics only
- No vendor SDKs bundled — routes through standard OTel Collector or Prometheus scraping
- No connectivity checks — verify your Collector or Prometheus target status separately
