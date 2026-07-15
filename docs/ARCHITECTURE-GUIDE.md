# Architecture Guide

## System context

`@kavyasritaniru/metrics-router` sits between the Temporal TypeScript SDK and observability backends. Its job is to convert a small, vendor-agnostic configuration into the exact `TelemetryOptions` shape that `Runtime.install()` requires, and to optionally generate an OpenTelemetry Collector sidecar configuration.

## Layered architecture

```mermaid
flowchart TB
    subgraph Application
      A[Worker code]
    end

    subgraph Router
      B[MetricsRouter]
      C[Config Loader]
      D[Zod Validator]
      E[Vendor Registry]
      F[Vendor Plugin]
      G[Diagnostics]
      H[Logger]
    end

    subgraph Temporal
      I[Runtime.install]
      J[Worker metrics]
    end

    subgraph Backend
      K[Prometheus / Dynatrace / Sumo Logic / Custom]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> B
    B --> I
    B --> G
    B --> H
    I --> J
    J --> K
```

## Layers

### 1. Public API (`src/index.ts`)

- `attachMetricsRouter(options)` — alias to `createMetricsRouter`
- `createMetricsRouter(options)` — returns a `MetricsRouter` instance
- `resolveTelemetry(options)` — pure function that returns `ResolvedTelemetry`
- `registerVendor(vendor)` — register a plugin in the global registry
- Error classes, logger, diagnostics types

### 2. Router (`src/router.ts`)

Orchestrates the lifecycle:

1. Register built-in vendors and any plugins.
2. Load configuration from code, env, `.env`, JSON/YAML.
3. Validate and normalize with Zod.
4. Resolve the vendor plugin and validate vendor-specific rules.
5. Resolve `TelemetryOptions.metrics`.
6. Generate sidecar Collector YAML if needed.
7. Record diagnostics.

`install()` is lazy and idempotent: it checks `Runtime.instance()` first and only calls `Runtime.install()` once.

### 3. Config loader (`src/config/loader.ts`)

Merges sources with precedence:

```text
defaults
  ↓ config file (YAML/JSON)
    ↓ .env file
      ↓ environment variables
        ↓ code options (configSource object, top-level options)
```

### 4. Validation (`src/config/schemas.ts`, `src/config/validator.ts`)

Zod schemas enforce:

- `serviceName` and `vendor` required
- `metricPrefix` ends with `_`
- `exportInterval` is a duration string (`30s`, `1m`, `1h`, `1d`)
- `otlpEndpoint` and `collectorUrl` start with `grpc://`, `http://`, or `https://`
- `prometheusBindAddress` non-empty

### 5. Vendor registry (`src/vendors/registry.ts`)

A `Map<string, MetricsVendor>`. Built-ins register on first use. External packages call `registerVendor(new MyVendor())` or pass `plugins` in the options.

### 6. Vendor plugin interface (`src/types.ts`)

```ts
interface MetricsVendor {
  readonly name: string;
  readonly supportedModes: readonly RoutingMode[];
  resolve(ctx: VendorResolutionContext): ResolvedMetricsExporter;
  generateCollectorConfig?(ctx: CollectorConfigContext): string;
  validate?(ctx: VendorValidationContext): void;
}
```

This is the Open/Closed principle in practice: new vendors can be added without touching existing code.

### 7. Sidecar generator (`src/sidecar/generateCollectorConfig.ts`)

Delegates YAML generation to the vendor's `generateCollectorConfig` hook. If the vendor does not support sidecar, it throws a clear `ConfigurationError`.

### 8. Diagnostics and logging

`DefaultDiagnostics` records init time, config load time, validation failures, plugin count, and selected vendor. `Logger` is injectable and defaults to `ConsoleLogger`.

## Sequence diagram

```mermaid
sequenceDiagram
    participant App as Worker code
    participant Router as MetricsRouter
    participant Loader as Config Loader
    participant Validator as Zod Validator
    participant Registry as Vendor Registry
    participant Vendor as Vendor Plugin
    participant Temporal as Runtime.install

    App->>Router: createMetricsRouter(options)
    Router->>Loader: loadConfiguration(options)
    Loader-->>Router: ResolvedConfig (merged)
    Router->>Validator: validateAndNormalizeConfig(config)
    Validator-->>Router: ResolvedConfig
    Router->>Registry: get(vendor)
    Registry-->>Router: MetricsVendor
    Router->>Vendor: validate(ctx)
    Vendor-->>Router: ok or throws
    Router->>Vendor: resolve(ctx)
    Vendor-->>Router: ResolvedMetricsExporter
    Router->>Router: build telemetryOptions
    opt mode === 'sidecar'
      Router->>Vendor: generateCollectorConfig(ctx)
      Vendor-->>Router: collector YAML
    end
    Router-->>App: MetricsRouter
    App->>Router: install()
    Router->>Temporal: Runtime.install(telemetryOptions)
```

## Class diagram

```mermaid
classDiagram
    class MetricsRouter {
        +telemetryOptions: TelemetryOptions
        +collectorConfigYaml?: string
        +install(): Runtime
        +startupReport(): StartupReport
        +healthCheck(): HealthStatus
        +getDiagnostics(): DiagnosticsSnapshot
    }

    class MetricsVendor {
        <<interface>>
        +name: string
        +supportedModes: RoutingMode[]
        +resolve(ctx): ResolvedMetricsExporter
        +validate(ctx)?
        +generateCollectorConfig(ctx)?: string
    }

    class VendorRegistry {
        -vendors: Map
        +register(vendor)
        +get(name): MetricsVendor
        +list(): string[]
    }

    class ConfigLoader {
        +loadConfiguration(options, logger): LoadConfigurationResult
    }

    class Diagnostics {
        +recordInitialization(startedAt)
        +recordConfigLoad(durationMs)
        +recordValidationFailure()
        +recordPluginRegistration(count)
        +setSelectedVendor(vendor)
        +snapshot(): DiagnosticsSnapshot
    }

    class Logger {
        <<interface>>
        +debug(message, ...meta)
        +info(message, ...meta)
        +warn(message, ...meta)
        +error(message, ...meta)
    }

    MetricsRouter --> VendorRegistry
    MetricsRouter --> ConfigLoader
    MetricsRouter --> Diagnostics
    MetricsRouter --> Logger
    VendorRegistry --> MetricsVendor
    PrometheusVendor ..|> MetricsVendor
    DynatraceOtelVendor ..|> MetricsVendor
    SumoLogicOtelVendor ..|> MetricsVendor
    DynatraceOneAgentVendor ..|> MetricsVendor
```

## Plugin architecture

```mermaid
flowchart LR
    A[External package] --> B[registerVendor]
    B --> C[VendorRegistry]
    D[Built-in vendors] --> C
    E[MetricsRouter] --> C
    C --> F[MetricsVendor]
    F --> G[resolve]
    F --> H[validate]
    F --> I[generateCollectorConfig]
```

## Why these decisions were made

### Plugin registry instead of switch statements

The original code had a switch on `vendor` in `resolveConfig.ts`. A registry decouples the core from vendor-specific logic and allows external packages to extend the library without a PR.

### Zod validation

Zod gives us type inference, runtime validation, and clear error messages in one place. The `resolvedConfigSchema` is the source of truth for normalized configuration.

### Dependency inversion

The `MetricsRouter` does not depend on `PrometheusVendor` or `DynatraceOtelVendor` directly. It depends on the `MetricsVendor` abstraction. Vendors are injected through the registry.

### Lazy `Runtime.install()`

`Runtime.install()` is process-global and throws if called twice. The router checks `Runtime.instance()` first, making `install()` idempotent and safe.

### Secrets masking

The startup report intentionally masks `apiToken` so that logs and diagnostics do not leak credentials.

## Scalability and maintainability

- Adding a vendor means adding one class and one call to `registerVendor`. No existing code changes.
- Validation is centralized; adding a new field means adding it to one schema.
- Diagnostics make it easy to observe the router's behavior in production without instrumenting the instrumenter.
- Tests are organized by domain (router, loader, validation, plugin, sidecar, diagnostics, startup, errors).
