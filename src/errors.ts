export class MetricsRouterError extends Error {
  cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = this.constructor.name;
    if (cause !== undefined) this.cause = cause;
  }
}

export class InvalidVendorError extends MetricsRouterError {}
export class ConfigurationError extends MetricsRouterError {}
export class AuthenticationError extends MetricsRouterError {}
export class ValidationError extends MetricsRouterError {}
export class RegistrationError extends MetricsRouterError {}
