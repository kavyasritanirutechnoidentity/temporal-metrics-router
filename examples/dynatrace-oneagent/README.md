# Dynatrace OneAgent example

This worker uses the `sidecar` mode to generate an OpenTelemetry Collector configuration for a Dynatrace OneAgent setup.

## Generate the Collector config

```bash
pnpm exec generate-collector-config --serviceName svc --vendor dynatrace-oneagent > collector.yaml
docker-compose up -d
pnpm exec tsx worker.ts
```

The worker writes metrics to the local collector, which is assumed to be managed by Dynatrace OneAgent.
