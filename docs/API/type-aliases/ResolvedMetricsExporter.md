[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / ResolvedMetricsExporter

# Type Alias: ResolvedMetricsExporter

> **ResolvedMetricsExporter** = \{ `prometheus`: \{ `bindAddress`: `string`; \}; \} \| \{ `otel`: \{ `url`: `string`; `headers?`: `Record`\<`string`, `string`\>; `metricsExportInterval?`: `string`; \}; \}

Defined in: [types.ts:67](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L67)

The shape Runtime.install() accepts for `telemetryOptions.metrics`.
