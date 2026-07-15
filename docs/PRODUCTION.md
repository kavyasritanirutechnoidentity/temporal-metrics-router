# Production Checklist

## Security

- [ ] Store `apiToken` and `otlpEndpoint` in secrets management, not in source code.
- [ ] Use `configSource: 'env'` and inject secrets through the runtime environment.
- [ ] Use an `.env` file for local development only; do not commit it.
- [ ] Verify the startup report masks `apiToken` before shipping logs to a central system.
- [ ] Run `healthCheck()` before `install()` if exposing readiness probes.
- [ ] Restrict Prometheus scrape endpoints to internal networks.

## Configuration

- [ ] Choose `serviceName`, `environment`, and `namespace` consistently across all workers.
- [ ] Use `metricPrefix: 'temporal_'` unless your backend requires a different prefix.
- [ ] Validate `exportInterval` is appropriate for your backend (default `30s`).
- [ ] For `direct` mode, confirm `OBS_OTLP_ENDPOINT` and `OBS_API_TOKEN` are set.
- [ ] For `collector`/`sidecar` mode, confirm the local OTel Collector is reachable at `OBS_COLLECTOR_URL`.
- [ ] Use `configFile` for environment-specific overrides, `code` options for service-specific values.

## Deployment

- [ ] Deploy the OTel Collector as a sidecar or daemonset before the worker starts.
- [ ] Mount the generated `collector.yaml` into `/etc/otelcol-contrib/config.yaml`.
- [ ] Call `router.install()` before `Worker.create()`.
- [ ] Call `router.startupReport().log()` during startup.
- [ ] Export `router.getDiagnostics()` as part of your startup metrics or logs.
- [ ] Add a readiness probe that checks `router.healthCheck().healthy`.

## Health and observability

- [ ] Collect the router's own diagnostics: `initDurationMs`, `configurationLoadDurationMs`, `validationFailures`, `registeredPluginCount`, `selectedVendor`.
- [ ] Alert on `validationFailures > 0` or `healthCheck().healthy === false`.
- [ ] Monitor `Temporal` worker metrics for `temporal_num_pollers` or `temporal_workflow_task_schedule_to_start_latency`.

## Performance

- [ ] Configuration is resolved once at startup; there is no per-request overhead.
- [ ] `Runtime.install()` is process-global; avoid calling it in hot paths.
- [ ] The startup report is computed on demand; it does not affect worker runtime.
- [ ] Generated YAML is a string; write it to disk once and reuse the sidecar config.

## Testing

- [ ] Run `pnpm test` in CI on every PR.
- [ ] Run `pnpm build` before publishing.
- [ ] Test `mode: 'sidecar'` output against the Collector version you deploy in production.
- [ ] Verify each vendor's `direct` and `collector` modes in a staging environment.

## Version compatibility

| `@kavyasritaniru/metrics-router` | `@temporalio/worker` | Node.js |
|---|---|---|
| `0.1.x` | `>=1.9.0` | `>=18.0.0` |

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Unknown vendor` error | Vendor not registered or typo in `vendor` | Check `getRegisteredVendors()`; call `registerVendor` for custom plugins |
| `Configuration validation failed` | Missing `serviceName`/`vendor` or invalid prefix | Check error details and Zod output |
| `Runtime already installed` | `install()` called twice or another library installed first | Use the returned `Runtime` instance; check `Runtime.instance()` |
| `direct mode requires an API token` | `OBS_API_TOKEN` missing or empty | Set secret or pass `configSource.apiToken` |
| No metrics in vendor UI | Collector not reachable, endpoint wrong, or network rules | Check `healthCheck()`, Collector logs, `OBS_OTLP_ENDPOINT` |
| `prometheus mode requires a prometheusBindAddress` | `configSource` did not provide `prometheusBindAddress` | Let it default to `0.0.0.0:9464` or set `OBS_PROMETHEUS_BIND` |
