#!/usr/bin/env node
/**
 * Usage:
 *   npx generate-collector-config --vendor dynatrace-otel --out otel-collector-config.yaml
 *
 * Reads credentials from the environment (same OBS_* vars as the library),
 * builds the same MetricsRouterOptions the library would use, and writes out
 * the Collector YAML. Meant for sidecar deployments where you want the
 * config file on disk before the containers start, rather than generating
 * it inline at process startup.
 */
import { writeFileSync } from 'fs';
import { loadFromEnv } from '../src/env';
import { generateCollectorConfig } from '../src/sidecar/generateCollectorConfig';
import { Vendor } from '../src/types';

const VALID_VENDORS: Vendor[] = ['prometheus', 'sumologic-otel', 'dynatrace-otel', 'dynatrace-oneagent'];

function parseArgs(argv: string[]) {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, '');
    const value = argv[i + 1];
    if (key && value) args[key] = value;
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const vendor = args.vendor as Vendor | undefined;
  const out = args.out ?? 'otel-collector-config.yaml';
  const serviceName = args['service-name'] ?? 'unnamed-service';

  if (!vendor || !VALID_VENDORS.includes(vendor)) {
    console.error(`--vendor must be one of: ${VALID_VENDORS.join(', ')}`);
    process.exit(1);
    return; // unreachable, but narrows `vendor` to Vendor for TS below
  }

  const creds = loadFromEnv();
  const yaml = generateCollectorConfig({ serviceName, vendor, mode: 'sidecar' }, creds);

  writeFileSync(out, yaml, 'utf8');
  console.log(`Wrote ${out} for vendor "${vendor}".`);
  if (vendor === 'dynatrace-otel' && (!creds.otlpEndpoint || !creds.apiToken)) {
    console.warn('Note: OBS_OTLP_ENDPOINT / OBS_API_TOKEN not set — placeholders were written instead.');
  }
  if (vendor === 'sumologic-otel' && !creds.otlpEndpoint) {
    console.warn('Note: OBS_OTLP_ENDPOINT not set — a placeholder Sumo Logic URL was written instead.');
  }
}

main();
