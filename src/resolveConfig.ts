import { loadFromEnv } from './env';
import { resolvePrometheus } from './vendors/prometheus';
import { resolveDynatrace } from './vendors/dynatrace';
import { resolveSumoLogic } from './vendors/sumologic';
import { MetricsRouterOptions, ResolvedTelemetry, VendorCredentials } from './types';

function resolveCredentials(options: MetricsRouterOptions): VendorCredentials {
  if (!options.configSource || options.configSource === 'env') {
    return loadFromEnv();
  }
  return options.configSource;
}

export function resolveTelemetry(options: MetricsRouterOptions): ResolvedTelemetry {
  const creds = resolveCredentials(options);

  const metrics =
    options.vendor === 'prometheus'
      ? resolvePrometheus(options, creds)
      : options.vendor === 'sumologic-otel'
      ? resolveSumoLogic(options, creds)
      : resolveDynatrace(options.vendor, options, creds);

  const globalTags: Record<string, string> = {
    app_service: options.serviceName,
    ...(options.environment ? { environment: options.environment } : {}),
    ...(options.namespace ? { app_namespace: options.namespace } : {}),
    ...(options.globalTags ?? {}),
  };

  return {
    metrics,
    metricPrefix: options.metricPrefix ?? 'temporal_',
    globalTags,
  };
}
