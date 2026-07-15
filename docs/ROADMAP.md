# Roadmap

## v0.1.0 (current)

- [x] Vendor-agnostic metrics routing for Temporal workers
- [x] Prometheus, Dynatrace OTel, Dynatrace OneAgent, Sumo Logic support
- [x] Plugin/vendor registry with built-in registration
- [x] Zod-based configuration validation
- [x] Code, `.env`, JSON, YAML, and environment variable configuration sources
- [x] Structured, injectable logger
- [x] Custom error classes
- [x] Diagnostics and health check
- [x] Sidecar Collector YAML generation
- [x] Comprehensive test suite

## v0.2.0

- [ ] Async vendor plugins (`resolve` can return `Promise<ResolvedMetricsExporter>`)
- [ ] Retry and timeout policy for `Runtime.install()`
- [ ] Runtime metric self-reporting (gauge of init time)
- [ ] Tracing support adapter (optional `TelemetryOptions.tracing`)
- [ ] CLI `--dry-run` flag to print config without installing Runtime
- [ ] CLI config validation command

## v1.0.0

- [ ] Stable plugin API
- [ ] Node.js 22 LTS support
- [ ] Webhook-based configuration reloading
- [ ] OpenTelemetry Collector config templating (custom fragments)
- [ ] Backpressure / circuit-breaker options for direct push
- [ ] Full documentation site

## v2.0

- [ ] OpenTelemetry SDK integration bridge (optional, non-breaking)
- [ ] Native OTel Resource attribute mapping
- [ ] Automatic Collector discovery (Kubernetes, ECS, etc.)
- [ ] Built-in metadata exporters (CloudWatch, Grafana, etc.)
- [ ] OpenTelemetry logs routing
- [ ] Enterprise security: secret rotation, mTLS, audit logging
