import { globalRegistry } from '../registry';
import { PrometheusVendor } from './prometheus';
import { DynatraceOtelVendor } from './dynatrace-otel';
import { DynatraceOneAgentVendor } from './dynatrace-oneagent';
import { SumoLogicOtelVendor } from './sumologic-otel';

export const BUILTIN_VENDORS = [
  new PrometheusVendor(),
  new DynatraceOtelVendor(),
  new DynatraceOneAgentVendor(),
  new SumoLogicOtelVendor(),
];

export function registerBuiltinVendors(registry = globalRegistry): void {
  for (const vendor of BUILTIN_VENDORS) {
    if (!registry.has(vendor.name)) {
      registry.register(vendor);
    }
  }
}
