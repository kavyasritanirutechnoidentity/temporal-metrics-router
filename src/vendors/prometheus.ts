import { MetricsRouterOptions, ResolvedMetricsExporter, VendorCredentials } from '../types';

/**
 * Prometheus is pull-based: we just open a scrape endpoint on the worker host.
 * `mode` is meaningless here (there's no push/collector distinction), so it's
 * accepted but ignored — the caller can still set it for consistency across
 * environments without special-casing Prometheus.
 */
export function resolvePrometheus(
  _options: MetricsRouterOptions,
  creds: VendorCredentials
): ResolvedMetricsExporter {
  const bindAddress = creds.prometheusBindAddress ?? '0.0.0.0:9464';
  return { prometheus: { bindAddress } };
}
