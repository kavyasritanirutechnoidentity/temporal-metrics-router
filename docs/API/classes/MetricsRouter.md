[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / MetricsRouter

# Class: MetricsRouter

Defined in: [router.ts:96](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L96)

## Implements

- [`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md)

## Constructors

### Constructor

> **new MetricsRouter**(`options`, `deps?`): `MetricsRouter`

Defined in: [router.ts:115](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L115)

#### Parameters

##### options

[`MetricsRouterOptions`](../interfaces/MetricsRouterOptions.md)

##### deps?

`RouterDependencies` = `{}`

#### Returns

`MetricsRouter`

## Properties

### VERSION

> `readonly` `static` **VERSION**: `string`

Defined in: [router.ts:97](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L97)

***

### telemetryOptions

> **telemetryOptions**: `TelemetryOptions`

Defined in: [router.ts:107](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L107)

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`telemetryOptions`](../interfaces/MetricsRouterHandle.md#telemetryoptions)

***

### collectorConfigYaml?

> `optional` **collectorConfigYaml?**: `string`

Defined in: [router.ts:108](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L108)

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`collectorConfigYaml`](../interfaces/MetricsRouterHandle.md#collectorconfigyaml)

## Methods

### create()

> `static` **create**(`options`, `deps?`): `MetricsRouter`

Defined in: [router.ts:99](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L99)

#### Parameters

##### options

[`MetricsRouterOptions`](../interfaces/MetricsRouterOptions.md)

##### deps?

`RouterDependencies` = `{}`

#### Returns

`MetricsRouter`

***

### attach()

> `static` **attach**(`options`, `deps?`): `MetricsRouter`

Defined in: [router.ts:103](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L103)

#### Parameters

##### options

[`MetricsRouterOptions`](../interfaces/MetricsRouterOptions.md)

##### deps?

`RouterDependencies` = `{}`

#### Returns

`MetricsRouter`

***

### install()

> **install**(): `Runtime`

Defined in: [router.ts:157](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L157)

#### Returns

`Runtime`

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`install`](../interfaces/MetricsRouterHandle.md#install)

***

### startupReport()

> **startupReport**(): [`StartupReport`](../interfaces/StartupReport.md)

Defined in: [router.ts:167](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L167)

#### Returns

[`StartupReport`](../interfaces/StartupReport.md)

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`startupReport`](../interfaces/MetricsRouterHandle.md#startupreport)

***

### healthCheck()

> **healthCheck**(): [`HealthStatus`](../interfaces/HealthStatus.md)

Defined in: [router.ts:185](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L185)

#### Returns

[`HealthStatus`](../interfaces/HealthStatus.md)

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`healthCheck`](../interfaces/MetricsRouterHandle.md#healthcheck)

***

### getDiagnostics()

> **getDiagnostics**(): [`DiagnosticsSnapshot`](../interfaces/DiagnosticsSnapshot.md)

Defined in: [router.ts:219](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/router.ts#L219)

#### Returns

[`DiagnosticsSnapshot`](../interfaces/DiagnosticsSnapshot.md)

#### Implementation of

[`MetricsRouterHandle`](../interfaces/MetricsRouterHandle.md).[`getDiagnostics`](../interfaces/MetricsRouterHandle.md#getdiagnostics)
