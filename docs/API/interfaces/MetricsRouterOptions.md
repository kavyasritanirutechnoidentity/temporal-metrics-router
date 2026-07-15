[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / MetricsRouterOptions

# Interface: MetricsRouterOptions

Defined in: [types.ts:23](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L23)

## Properties

### serviceName

> **serviceName**: `string`

Defined in: [types.ts:25](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L25)

The `service.name` resource attribute.

***

### environment?

> `optional` **environment?**: `string`

Defined in: [types.ts:26](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L26)

***

### namespace?

> `optional` **namespace?**: `string`

Defined in: [types.ts:28](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L28)

Free-form grouping label, added as `app_namespace`.

***

### vendor

> **vendor**: `string`

Defined in: [types.ts:30](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L30)

Registered vendor name, e.g. 'prometheus', 'dynatrace-otel'.

***

### mode?

> `optional` **mode?**: [`RoutingMode`](../type-aliases/RoutingMode.md)

Defined in: [types.ts:32](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L32)

Transport mode.  Default depends on the vendor.

***

### configSource?

> `optional` **configSource?**: [`VendorCredentials`](VendorCredentials.md) \| `"env"`

Defined in: [types.ts:38](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L38)

Override configuration sources.  Can be `'env'` to read environment variables,
or an explicit credentials object.  New code should prefer top-level options
plus `configFile` / `envPrefix`.

***

### metricPrefix?

> `optional` **metricPrefix?**: `string`

Defined in: [types.ts:40](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L40)

Prefix for all Temporal metric names.

#### Default

```ts
'temporal_'
```

***

### globalTags?

> `optional` **globalTags?**: `Record`\<`string`, `string`\>

Defined in: [types.ts:42](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L42)

Additional static tags merged into `globalTags`.

***

### exportInterval?

> `optional` **exportInterval?**: `string`

Defined in: [types.ts:44](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L44)

OTLP push interval.

#### Default

```ts
'30s'
```

***

### logger?

> `optional` **logger?**: `Logger`

Defined in: [types.ts:48](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L48)

Optional structured logger.  Falls back to console logging.

***

### dotenv?

> `optional` **dotenv?**: `string` \| `boolean`

Defined in: [types.ts:50](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L50)

Load `.env` file at the given path.

#### Default

'.env' when `loadDotenv` is true.

***

### configFile?

> `optional` **configFile?**: `string` \| `boolean`

Defined in: [types.ts:52](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L52)

Load a JSON or YAML config file.

#### Default

```ts
'metrics-router.config.{yaml,yml,json}'
```

***

### envPrefix?

> `optional` **envPrefix?**: `string`

Defined in: [types.ts:54](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L54)

Environment variable prefix.

#### Default

```ts
'OBS_' for backward compatibility.
```

***

### plugins?

> `optional` **plugins?**: [`VendorPlugin`](VendorPlugin.md)[]

Defined in: [types.ts:56](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/types.ts#L56)

Inject custom vendor plugins.
