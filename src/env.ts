import { VendorCredentials } from './types';

function readEnv(name: string): string | undefined {
  const v = process.env[name];
  return v && v.length > 0 ? v : undefined;
}

/**
 * Reads a fixed, documented set of env vars into VendorCredentials.
 * Nothing here is vendor-specific in *name* on purpose — the router already
 * knows which vendor you picked, so it only needs the raw values.
 *
 * OBS_OTLP_ENDPOINT       - gRPC OTLP endpoint (direct-to-vendor or collector)
 * OBS_API_TOKEN           - bearer/API token, sent as Authorization header
 * OBS_EXTRA_HEADERS       - "key1=value1,key2=value2" additional headers
 * OBS_PROMETHEUS_BIND     - bind address for the Prometheus scrape endpoint
 * OBS_COLLECTOR_URL       - local sidecar collector's OTLP listener
 */
export function loadFromEnv(): VendorCredentials {
  const extraHeadersRaw = readEnv('OBS_EXTRA_HEADERS');
  const headers: Record<string, string> = {};
  if (extraHeadersRaw) {
    for (const pair of extraHeadersRaw.split(',')) {
      const [key, ...rest] = pair.split('=');
      if (key && rest.length > 0) {
        headers[key.trim()] = rest.join('=').trim();
      }
    }
  }

  return {
    otlpEndpoint: readEnv('OBS_OTLP_ENDPOINT'),
    apiToken: readEnv('OBS_API_TOKEN'),
    headers: Object.keys(headers).length > 0 ? headers : undefined,
    prometheusBindAddress: readEnv('OBS_PROMETHEUS_BIND'),
    collectorUrl: readEnv('OBS_COLLECTOR_URL'),
  };
}
