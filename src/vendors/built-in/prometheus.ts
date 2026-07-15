import type { MetricsVendor, VendorResolutionContext, VendorValidationContext } from '../../types';
import { ConfigurationError } from '../../errors';

export class PrometheusVendor implements MetricsVendor {
  readonly name = 'prometheus' as const;
  readonly supportedModes = ['direct', 'collector', 'sidecar'] as const;
  readonly metadata = {
    displayName: 'Prometheus',
    description: 'Prometheus scrape endpoint exposed by the Temporal worker.',
    defaultMode: 'direct' as const,
    supportsSidecarCollector: false,
  };

  validate({ config }: VendorValidationContext): void {
    if (config.mode && config.mode !== 'direct' && config.mode !== 'collector' && config.mode !== 'sidecar') {
      throw new ConfigurationError(`Prometheus does not support mode "${config.mode}"`);
    }
  }

  resolve({ config }: VendorResolutionContext) {
    const bindAddress = config.prometheusBindAddress ?? '0.0.0.0:9464';
    return { prometheus: { bindAddress } };
  }
}
