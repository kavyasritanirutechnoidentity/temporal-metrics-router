[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / MetricsVendor

# Interface: MetricsVendor

Defined in: [types.ts:121](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L121)

## Properties

### name

> `readonly` **name**: `string`

Defined in: [types.ts:123](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L123)

Unique vendor identifier used in `MetricsRouterOptions.vendor`.

***

### supportedModes

> `readonly` **supportedModes**: readonly [`RoutingMode`](../type-aliases/RoutingMode.md)[]

Defined in: [types.ts:125](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L125)

Which routing modes this vendor supports.

***

### metadata?

> `readonly` `optional` **metadata?**: `VendorMetadata`

Defined in: [types.ts:127](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L127)

Optional vendor metadata.

## Methods

### resolve()

> **resolve**(`ctx`): [`ResolvedMetricsExporter`](../type-aliases/ResolvedMetricsExporter.md)

Defined in: [types.ts:129](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L129)

Resolve the Temporal Runtime metrics exporter configuration.

#### Parameters

##### ctx

[`VendorResolutionContext`](VendorResolutionContext.md)

#### Returns

[`ResolvedMetricsExporter`](../type-aliases/ResolvedMetricsExporter.md)

***

### generateCollectorConfig()?

> `optional` **generateCollectorConfig**(`ctx`): `string`

Defined in: [types.ts:131](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L131)

Optional sidecar Collector YAML generator.

#### Parameters

##### ctx

[`CollectorConfigContext`](CollectorConfigContext.md)

#### Returns

`string`

***

### validate()?

> `optional` **validate**(`ctx`): `void`

Defined in: [types.ts:133](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L133)

Optional validation hook; throw ValidationError/ConfigurationError on invalid setup.

#### Parameters

##### ctx

[`VendorValidationContext`](VendorValidationContext.md)

#### Returns

`void`
