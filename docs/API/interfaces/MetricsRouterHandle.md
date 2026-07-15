[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / MetricsRouterHandle

# Interface: MetricsRouterHandle

Defined in: [types.ts:77](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L77)

## Properties

### telemetryOptions

> **telemetryOptions**: `TelemetryOptions`

Defined in: [types.ts:78](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L78)

***

### collectorConfigYaml?

> `optional` **collectorConfigYaml?**: `string`

Defined in: [types.ts:81](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L81)

## Methods

### install()

> **install**(): `Runtime`

Defined in: [types.ts:79](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L79)

#### Returns

`Runtime`

***

### startupReport()

> **startupReport**(): [`StartupReport`](StartupReport.md)

Defined in: [types.ts:80](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L80)

#### Returns

[`StartupReport`](StartupReport.md)

***

### healthCheck()

> **healthCheck**(): [`HealthStatus`](HealthStatus.md)

Defined in: [types.ts:82](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L82)

#### Returns

[`HealthStatus`](HealthStatus.md)

***

### getDiagnostics()

> **getDiagnostics**(): [`DiagnosticsSnapshot`](DiagnosticsSnapshot.md)

Defined in: [types.ts:83](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L83)

#### Returns

[`DiagnosticsSnapshot`](DiagnosticsSnapshot.md)
