import type { MetricsVendor } from '../types';
import { InvalidVendorError, RegistrationError } from '../errors';

export class VendorRegistry {
  private readonly vendors = new Map<string, MetricsVendor>();

  register(vendor: MetricsVendor): void {
    if (!vendor || !vendor.name) {
      throw new RegistrationError('Vendor must have a non-empty name');
    }
    if (this.vendors.has(vendor.name)) {
      throw new RegistrationError(`Vendor "${vendor.name}" is already registered`);
    }
    this.vendors.set(vendor.name, vendor);
  }

  get(name: string): MetricsVendor {
    const vendor = this.vendors.get(name);
    if (!vendor) {
      throw new InvalidVendorError(`Unknown vendor "${name}". Registered vendors: ${this.list().join(', ') || 'none'}`);
    }
    return vendor;
  }

  list(): string[] {
    return Array.from(this.vendors.keys()).sort();
  }

  has(name: string): boolean {
    return this.vendors.has(name);
  }
}

export const globalRegistry = new VendorRegistry();

export function registerVendor(vendor: MetricsVendor): void {
  globalRegistry.register(vendor);
}

export function getVendor(name: string): MetricsVendor {
  return globalRegistry.get(name);
}

export function getRegisteredVendors(): string[] {
  return globalRegistry.list();
}

export function isSupportedVendor(name: string, registry: VendorRegistry = globalRegistry): boolean {
  return registry.has(name);
}

export function isSupportedMode(name: string, mode: string, registry: VendorRegistry = globalRegistry): boolean {
  const vendor = registry.has(name) ? registry.get(name) : undefined;
  return vendor ? vendor.supportedModes.includes(mode as any) : false;
}
