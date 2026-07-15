# Sumo Logic OTel example

This worker sends OTLP metrics through a local OpenTelemetry Collector to a Sumo Logic HTTP endpoint.

## Setup

```bash
pnpm install
docker-compose up -d otel-collector
pnpm exec tsx worker.ts
```

Set `SUMO_OTLP_URL` in your environment or `.env` file. The Collector forwards to that endpoint.
