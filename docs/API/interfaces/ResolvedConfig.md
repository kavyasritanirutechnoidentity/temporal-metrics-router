[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / ResolvedConfig

# Interface: ResolvedConfig

Defined in: [types.ts:154](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L154)

Configuration values loaded from the environment, files, or supplied directly
in code.  These are the raw, vendor-agnostic transport values.

## Extends

- [`VendorCredentials`](VendorCredentials.md)

## Properties

### otlpEndpoint?

> `optional` **otlpEndpoint?**: `string`

Defined in: [types.ts:16](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L16)

#### Inherited from

[`VendorCredentials`](VendorCredentials.md).[`otlpEndpoint`](VendorCredentials.md#otlpendpoint)

***

### apiToken?

> `optional` **apiToken?**: `string`

Defined in: [types.ts:17](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L17)

#### Inherited from

[`VendorCredentials`](VendorCredentials.md).[`apiToken`](VendorCredentials.md#apitoken)

***

### headers?

> `optional` **headers?**: `Record`\<`string`, `string`\>

Defined in: [types.ts:18](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L18)

#### Inherited from

[`VendorCredentials`](VendorCredentials.md).[`headers`](VendorCredentials.md#headers)

***

### prometheusBindAddress?

> `optional` **prometheusBindAddress?**: `string`

Defined in: [types.ts:19](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L19)

#### Inherited from

[`VendorCredentials`](VendorCredentials.md).[`prometheusBindAddress`](VendorCredentials.md#prometheusbindaddress)

***

### collectorUrl?

> `optional` **collectorUrl?**: `string`

Defined in: [types.ts:20](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L20)

#### Inherited from

[`VendorCredentials`](VendorCredentials.md).[`collectorUrl`](VendorCredentials.md#collectorurl)

***

### serviceName

> **serviceName**: `string`

Defined in: [types.ts:155](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L155)

***

### environment?

> `optional` **environment?**: `string`

Defined in: [types.ts:156](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L156)

***

### namespace?

> `optional` **namespace?**: `string`

Defined in: [types.ts:157](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L157)

***

### vendor

> **vendor**: `string`

Defined in: [types.ts:158](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L158)

***

### mode

> **mode**: [`RoutingMode`](../type-aliases/RoutingMode.md)

Defined in: [types.ts:159](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L159)

***

### metricPrefix

> **metricPrefix**: `string`

Defined in: [types.ts:160](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L160)

***

### globalTags

> **globalTags**: `Record`\<`string`, `string`\>

Defined in: [types.ts:161](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L161)

***

### exportInterval

> **exportInterval**: `string`

Defined in: [types.ts:162](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L162)
