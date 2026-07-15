[**@kavyasritaniru/metrics-router**](../README.md)

***

[@kavyasritaniru/metrics-router](../globals.md) / ConsoleLogger

# Class: ConsoleLogger

Defined in: [logger.ts:21](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L21)

Simple console logger that prefixes messages with a level tag.

## Implements

- `Logger`

## Constructors

### Constructor

> **new ConsoleLogger**(`namespace?`): `ConsoleLogger`

Defined in: [logger.ts:22](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L22)

#### Parameters

##### namespace?

`string` = `'@kavyasritaniru/metrics-router'`

#### Returns

`ConsoleLogger`

## Methods

### debug()

> **debug**(`message`, ...`meta`): `void`

Defined in: [logger.ts:33](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L33)

#### Parameters

##### message

`string`

##### meta

...`unknown`[]

#### Returns

`void`

#### Implementation of

`Logger.debug`

***

### info()

> **info**(`message`, ...`meta`): `void`

Defined in: [logger.ts:36](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L36)

#### Parameters

##### message

`string`

##### meta

...`unknown`[]

#### Returns

`void`

#### Implementation of

`Logger.info`

***

### warn()

> **warn**(`message`, ...`meta`): `void`

Defined in: [logger.ts:39](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L39)

#### Parameters

##### message

`string`

##### meta

...`unknown`[]

#### Returns

`void`

#### Implementation of

`Logger.warn`

***

### error()

> **error**(`message`, ...`meta`): `void`

Defined in: [logger.ts:42](https://github.com/kavyasritanirutechnoidentity/temporal-metrics-router/blob/78ee63479c7a404dafe9810e48bc279d2aac4119/src/logger.ts#L42)

#### Parameters

##### message

`string`

##### meta

...`unknown`[]

#### Returns

`void`

#### Implementation of

`Logger.error`
