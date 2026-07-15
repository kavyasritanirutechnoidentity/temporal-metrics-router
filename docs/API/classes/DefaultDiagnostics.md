[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / DefaultDiagnostics

# Class: DefaultDiagnostics

Defined in: [diagnostics.ts:13](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L13)

## Implements

- `Diagnostics`

## Constructors

### Constructor

> **new DefaultDiagnostics**(): `DefaultDiagnostics`

#### Returns

`DefaultDiagnostics`

## Methods

### recordInitialization()

> **recordInitialization**(`startedAt`): `void`

Defined in: [diagnostics.ts:21](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L21)

#### Parameters

##### startedAt

`number`

#### Returns

`void`

#### Implementation of

`Diagnostics.recordInitialization`

***

### recordConfigLoad()

> **recordConfigLoad**(`durationMs`): `void`

Defined in: [diagnostics.ts:26](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L26)

#### Parameters

##### durationMs

`number`

#### Returns

`void`

#### Implementation of

`Diagnostics.recordConfigLoad`

***

### recordValidationFailure()

> **recordValidationFailure**(): `void`

Defined in: [diagnostics.ts:30](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L30)

#### Returns

`void`

#### Implementation of

`Diagnostics.recordValidationFailure`

***

### recordPluginRegistration()

> **recordPluginRegistration**(`count`): `void`

Defined in: [diagnostics.ts:34](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L34)

#### Parameters

##### count

`number`

#### Returns

`void`

#### Implementation of

`Diagnostics.recordPluginRegistration`

***

### setSelectedVendor()

> **setSelectedVendor**(`vendor`): `void`

Defined in: [diagnostics.ts:38](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L38)

#### Parameters

##### vendor

`string`

#### Returns

`void`

#### Implementation of

`Diagnostics.setSelectedVendor`

***

### snapshot()

> **snapshot**(): [`DiagnosticsSnapshot`](../interfaces/DiagnosticsSnapshot.md)

Defined in: [diagnostics.ts:42](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/diagnostics.ts#L42)

#### Returns

[`DiagnosticsSnapshot`](../interfaces/DiagnosticsSnapshot.md)

#### Implementation of

`Diagnostics.snapshot`
