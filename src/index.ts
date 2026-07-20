export { VERSION } from './version';
export { attachMetricsRouter, createMetricsRouter, MetricsRouter, resolveTelemetry } from './router';
export {
  createVendor,
  getRegisteredVendors,
  getVendor,
  globalRegistry,
  isSupportedMode,
  isSupportedVendor,
  registerVendor,
  VendorRegistry,
} from './vendors';
export { ConsoleLogger, defaultLogger, NoopLogger } from './logger';
export { DefaultDiagnostics } from './diagnostics';
export { generateCollectorConfig } from './sidecar/generateCollectorConfig';
export {
  AuthenticationError,
  ConfigurationError,
  InvalidVendorError,
  MetricsRouterError,
  RegistrationError,
  ValidationError,
} from './errors';

export type {
  CollectorConfigContext,
  DiagnosticsSnapshot,
  HealthStatus,
  Logger,
  MetricsRouterHandle,
  MetricsRouterOptions,
  MetricsVendor,
  ResolvedConfig,
  ResolvedMetricsExporter,
  ResolvedTelemetry,
  RoutingMode,
  StartupReport,
  VendorContext,
  VendorCredentials,
  VendorPlugin,
  VendorResolutionContext,
  VendorValidationContext,
} from './types';

export type { MetricsRouterOptionsInput } from './config/schemas';
