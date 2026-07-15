[**@kavyasritaniru/metrics-router**](README.md)

***

# @kavyasritaniru/metrics-router

## Classes

- [DefaultDiagnostics](classes/DefaultDiagnostics.md)
- [MetricsRouterError](classes/MetricsRouterError.md)
- [InvalidVendorError](classes/InvalidVendorError.md)
- [ConfigurationError](classes/ConfigurationError.md)
- [AuthenticationError](classes/AuthenticationError.md)
- [ValidationError](classes/ValidationError.md)
- [RegistrationError](classes/RegistrationError.md)
- [NoopLogger](classes/NoopLogger.md)
- [ConsoleLogger](classes/ConsoleLogger.md)
- [MetricsRouter](classes/MetricsRouter.md)
- [VendorRegistry](classes/VendorRegistry.md)

## Interfaces

- [VendorCredentials](interfaces/VendorCredentials.md)
- [MetricsRouterOptions](interfaces/MetricsRouterOptions.md)
- [VendorPlugin](interfaces/VendorPlugin.md)
- [ResolvedTelemetry](interfaces/ResolvedTelemetry.md)
- [MetricsRouterHandle](interfaces/MetricsRouterHandle.md)
- [StartupReport](interfaces/StartupReport.md)
- [HealthStatus](interfaces/HealthStatus.md)
- [DiagnosticsSnapshot](interfaces/DiagnosticsSnapshot.md)
- [MetricsVendor](interfaces/MetricsVendor.md)
- [VendorResolutionContext](interfaces/VendorResolutionContext.md)
- [VendorValidationContext](interfaces/VendorValidationContext.md)
- [CollectorConfigContext](interfaces/CollectorConfigContext.md)
- [ResolvedConfig](interfaces/ResolvedConfig.md)

## Type Aliases

- [MetricsRouterOptionsInput](type-aliases/MetricsRouterOptionsInput.md)
- [Logger](type-aliases/Logger.md)
- [RoutingMode](type-aliases/RoutingMode.md)
- [ResolvedMetricsExporter](type-aliases/ResolvedMetricsExporter.md)

## Variables

- [defaultLogger](variables/defaultLogger.md)
- [globalRegistry](variables/globalRegistry.md)
- [VERSION](variables/VERSION.md)

## Functions

- [resolveTelemetry](functions/resolveTelemetry.md)
- [createMetricsRouter](functions/createMetricsRouter.md)
- [attachMetricsRouter](functions/attachMetricsRouter.md)
- [generateCollectorConfig](functions/generateCollectorConfig.md)
- [createVendor](functions/createVendor.md)
- [registerVendor](functions/registerVendor.md)
- [getVendor](functions/getVendor.md)
- [getRegisteredVendors](functions/getRegisteredVendors.md)
- [isSupportedVendor](functions/isSupportedVendor.md)
- [isSupportedMode](functions/isSupportedMode.md)
