# Dynatrace OTel example

This worker sends OTLP metrics through a local OpenTelemetry Collector to Dynatrace.

## Setup

```bash
pnpm install
docker-compose up -d otel-collector
pnpm exec tsx worker.ts
```

The Collector forwards to `https://{YOUR_ENV}.live.dynatrace.com/api/v2/otlp/v1/metrics`.
Set `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` in the Collector config.
