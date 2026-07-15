# Examples

Each folder is a self-contained sample of a Temporal Worker with metrics routing configured for a specific vendor.

## Running an example

1. Make sure a Temporal Server is running (default `127.0.0.1:7233`).
2. Choose the vendor folder and run the worker:

```bash
cd examples/prometheus
pnpm exec tsx worker.ts
```

3. For Prometheus, metrics are available at `http://localhost:9464/metrics`.
4. For Dynatrace or Sumo Logic, run the local OpenTelemetry Collector first:

```bash
cd examples/dynatrace-otel
docker-compose up -d
cd ..
..
pnpm exec tsx worker.ts
```

## Folders

- `prometheus` — pull-based Prometheus endpoint.
- `dynatrace-otel` — OTLP metrics to a local Collector for Dynatrace.
- `dynatrace-oneagent` — sidecar Collector YAML for Dynatrace OneAgent.
- `sumologic-otel` — OTLP metrics to a local Collector for Sumo Logic.
