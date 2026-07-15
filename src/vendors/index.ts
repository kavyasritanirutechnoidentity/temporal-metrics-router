import { globalRegistry, VendorRegistry } from './registry';
import { registerBuiltinVendors } from './built-in';
import type { MetricsVendor } from '../types';

export { globalRegistry, VendorRegistry };
export { registerBuiltinVendors, BUILTIN_VENDORS } from './built-in';
export { PrometheusVendor } from './built-in/prometheus';
export { DynatraceOtelVendor } from './built-in/dynatrace-otel';
export { DynatraceOneAgentVendor } from './built-in/dynatrace-oneagent';
export { SumoLogicOtelVendor } from './built-in/sumologic-otel';
export { createVendor, type CreateVendorOptions } from './createVendor';

function ensureBuiltinVendors(): void {
  registerBuiltinVendors(globalRegistry);
}

export function registerVendor(vendor: MetricsVendor): void {
  ensureBuiltinVendors();
  globalRegistry.register(vendor);
}

export function getVendor(name: string): MetricsVendor {
  ensureBuiltinVendors();
  return globalRegistry.get(name);
}

export function getRegisteredVendors(): string[] {
  ensureBuiltinVendors();
  return globalRegistry.list();
}

export function isSupportedVendor(name: string): boolean {
  ensureBuiltinVendors();
  return globalRegistry.has(name);
}

export function isSupportedMode(name: string, mode: string): boolean {
  ensureBuiltinVendors();
  const vendor = globalRegistry.has(name) ? globalRegistry.get(name) : undefined;
  return vendor ? vendor.supportedModes.includes(mode as any) : false;
}
