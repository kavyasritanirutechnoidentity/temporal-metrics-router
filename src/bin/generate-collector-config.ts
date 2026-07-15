#!/usr/bin/env node
/**
 * CLI entry point for generating an OTel Collector sidecar configuration.
 *
 * Usage:
 *   npx generate-collector-config --vendor dynatrace-otel --out otel-collector-config.yaml --service-name payment-worker
 */
import { writeFileSync } from 'fs';
import { createMetricsRouter } from '../router';
import { NoopLogger } from '../logger';
import { ConfigurationError, ValidationError } from '../errors';
import type { MetricsRouterOptions } from '../types';

const VALID_VENDORS = ['prometheus', 'sumologic-otel', 'dynatrace-otel', 'dynatrace-oneagent'];

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, '');
    const value = argv[i + 1];
    if (key && value) args[key] = value;
  }
  return args;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const vendor = args.vendor;
  const out = args.out ?? 'otel-collector-config.yaml';
  const serviceName = args['service-name'] ?? 'unnamed-service';

  if (!vendor || !VALID_VENDORS.includes(vendor)) {
    console.error(`--vendor must be one of: ${VALID_VENDORS.join(', ')}`);
    process.exit(1);
    return;
  }

  const options: MetricsRouterOptions = {
    serviceName,
    vendor,
    mode: 'sidecar',
    logger: new NoopLogger(),
  };

  if (args['config-file']) options.configFile = args['config-file'];
  if (args['env-prefix']) options.envPrefix = args['env-prefix'];

  try {
    const router = createMetricsRouter(options);
    const yaml = router.collectorConfigYaml;
    if (!yaml) {
      throw new ConfigurationError(`Vendor "${vendor}" did not produce a Collector configuration`);
    }
    writeFileSync(out, yaml, 'utf8');
    console.log(`Wrote ${out} for vendor "${vendor}".`);
  } catch (error) {
    if (error instanceof ValidationError || error instanceof ConfigurationError) {
      console.error(error.message);
    } else {
      console.error((error as Error).message);
    }
    process.exit(1);
  }
}

main();
