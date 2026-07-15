import type { CollectorConfigContext, MetricsVendor } from '../types';
import { ConfigurationError } from '../errors';

export function generateCollectorConfig(vendor: MetricsVendor, context: CollectorConfigContext): string {
  if (!vendor.generateCollectorConfig) {
    throw new ConfigurationError(
      `Vendor "${context.options.vendor}" does not provide a sidecar Collector configuration generator`
    );
  }
  return vendor.generateCollectorConfig(context);
}
