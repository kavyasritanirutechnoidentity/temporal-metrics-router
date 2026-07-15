[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / VendorRegistry

# Class: VendorRegistry

Defined in: [vendors/registry.ts:4](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/vendors/registry.ts#L4)

## Constructors

### Constructor

> **new VendorRegistry**(): `VendorRegistry`

#### Returns

`VendorRegistry`

## Methods

### register()

> **register**(`vendor`): `void`

Defined in: [vendors/registry.ts:7](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/vendors/registry.ts#L7)

#### Parameters

##### vendor

[`MetricsVendor`](../interfaces/MetricsVendor.md)

#### Returns

`void`

***

### get()

> **get**(`name`): [`MetricsVendor`](../interfaces/MetricsVendor.md)

Defined in: [vendors/registry.ts:17](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/vendors/registry.ts#L17)

#### Parameters

##### name

`string`

#### Returns

[`MetricsVendor`](../interfaces/MetricsVendor.md)

***

### list()

> **list**(): `string`[]

Defined in: [vendors/registry.ts:25](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/vendors/registry.ts#L25)

#### Returns

`string`[]

***

### has()

> **has**(`name`): `boolean`

Defined in: [vendors/registry.ts:29](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/vendors/registry.ts#L29)

#### Parameters

##### name

`string`

#### Returns

`boolean`
