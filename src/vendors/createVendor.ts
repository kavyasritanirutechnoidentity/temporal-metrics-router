import type {
  CollectorConfigContext,
  MetricsVendor,
  VendorMetadata,
  VendorResolutionContext,
  VendorValidationContext,
} from '../types';

export interface CreateVendorOptions {
  name: string;
  supportedModes: readonly string[];
  metadata?: VendorMetadata;
  resolve: (ctx: VendorResolutionContext) => any;
  validate?: (ctx: VendorValidationContext) => void;
  generateCollectorConfig?: (ctx: CollectorConfigContext) => string;
}

export function createVendor(options: CreateVendorOptions): MetricsVendor {
  return {
    name: options.name,
    supportedModes: options.supportedModes as any,
    metadata: options.metadata,
    resolve: options.resolve,
    validate: options.validate,
    generateCollectorConfig: options.generateCollectorConfig,
  };
}
