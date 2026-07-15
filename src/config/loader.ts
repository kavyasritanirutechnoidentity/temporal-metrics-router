import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import * as yaml from 'js-yaml';
import { config as loadDotenvFile } from 'dotenv';
import type { Logger } from '../logger';
import type { MetricsRouterOptions, ResolvedConfig, VendorCredentials } from '../types';
import { defaultLogger } from '../logger';
import { ConfigurationError } from '../errors';

const DEFAULT_ENV_PREFIX = 'OBS_';

interface ConfigFileShape {
  serviceName?: string;
  environment?: string;
  namespace?: string;
  vendor?: string;
  mode?: 'direct' | 'collector' | 'sidecar';
  metricPrefix?: string;
  globalTags?: Record<string, string>;
  exportInterval?: string;
  credentials?: VendorCredentials;
  [key: string]: unknown;
}

function readEnv(prefix: string, name: string): string | undefined {
  const full = `${prefix}${name}`;
  const v = process.env[full];
  return v && v.length > 0 ? v : undefined;
}

function parseExtraHeaders(raw: string): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const pair of raw.split(',')) {
    const [key, ...rest] = pair.split('=');
    if (key && rest.length > 0) {
      headers[key.trim()] = rest.join('=').trim();
    }
  }
  return headers;
}

function envToCredentials(prefix: string): Partial<VendorCredentials> {
  const creds: Partial<VendorCredentials> = {};
  const otlp = readEnv(prefix, 'OTLP_ENDPOINT');
  const token = readEnv(prefix, 'API_TOKEN');
  const bind = readEnv(prefix, 'PROMETHEUS_BIND');
  const collector = readEnv(prefix, 'COLLECTOR_URL');
  const extraHeaders = readEnv(prefix, 'EXTRA_HEADERS');

  if (otlp) creds.otlpEndpoint = otlp;
  if (token) creds.apiToken = token;
  if (bind) creds.prometheusBindAddress = bind;
  if (collector) creds.collectorUrl = collector;
  if (extraHeaders) creds.headers = parseExtraHeaders(extraHeaders);

  return creds;
}

function envToMetadata(prefix: string): Partial<ResolvedConfig> {
  const meta: Partial<ResolvedConfig> = {};
  const vendor = readEnv(prefix, 'VENDOR');
  const serviceName = readEnv(prefix, 'SERVICE_NAME');
  const environment = readEnv(prefix, 'ENVIRONMENT');
  const namespace = readEnv(prefix, 'NAMESPACE');
  const metricPrefix = readEnv(prefix, 'METRIC_PREFIX');
  const exportInterval = readEnv(prefix, 'EXPORT_INTERVAL');

  if (vendor) meta.vendor = vendor;
  if (serviceName) meta.serviceName = serviceName;
  if (environment) meta.environment = environment;
  if (namespace) meta.namespace = namespace;
  if (metricPrefix) meta.metricPrefix = metricPrefix;
  if (exportInterval) meta.exportInterval = exportInterval;

  return meta;
}

function resolveConfigFilePath(raw: boolean | string | undefined): string | undefined {
  if (raw === false || raw === undefined) return undefined;
  if (raw === true) {
    const candidates = ['metrics-router.config.yaml', 'metrics-router.config.yml', 'metrics-router.config.json'];
    for (const candidate of candidates) {
      if (existsSync(resolve(process.cwd(), candidate))) return resolve(process.cwd(), candidate);
    }
    return undefined;
  }
  return resolve(process.cwd(), raw);
}

function resolveDotenvPath(raw: boolean | string | undefined): string | undefined {
  if (raw === false || raw === undefined) return undefined;
  if (raw === true) return resolve(process.cwd(), '.env');
  return resolve(process.cwd(), raw);
}

function loadConfigFile(filePath: string, logger: Logger): ConfigFileShape {
  logger.debug('Loading configuration file', { filePath });
  const content = readFileSync(filePath, 'utf8');
  const isYaml = filePath.endsWith('.yaml') || filePath.endsWith('.yml');
  try {
    return isYaml ? (yaml.load(content) as ConfigFileShape) : (JSON.parse(content) as ConfigFileShape);
  } catch (cause) {
    throw new ConfigurationError(`Failed to parse config file ${filePath}: ${(cause as Error).message}`, cause);
  }
}

export interface LoadConfigurationResult {
  config: ResolvedConfig;
  loadTimeMs: number;
  modeDefaulted: boolean;
}

export function loadConfiguration(
  options: MetricsRouterOptions,
  logger: Logger = defaultLogger,
  startTime = Date.now()
): LoadConfigurationResult {
  const prefix = options.envPrefix ?? DEFAULT_ENV_PREFIX;
  const dotenvPath = resolveDotenvPath(options.dotenv);

  if (dotenvPath && existsSync(dotenvPath)) {
    logger.debug('Loading dotenv file', { dotenvPath });
    loadDotenvFile({ path: dotenvPath });
  }

  const configFilePath = resolveConfigFilePath(options.configFile);
  const fileConfig: ConfigFileShape = configFilePath ? loadConfigFile(configFilePath, logger) : {};

  const envCredentials = envToCredentials(prefix);
  const envMetadata = envToMetadata(prefix);

  const fileCredentials: VendorCredentials =
    typeof fileConfig.credentials === 'object' && fileConfig.credentials !== null ? fileConfig.credentials : {};

  const configSourceCredentials = options.configSource && options.configSource !== 'env' ? options.configSource : {};

  const mergedCredentials: VendorCredentials = {
    ...fileCredentials,
    ...envCredentials,
    ...configSourceCredentials,
  };

  const mergedTags: Record<string, string> = {
    ...(fileConfig.globalTags ?? {}),
    ...(options.globalTags ?? {}),
  };

  const mode =
    options.mode ?? (envMetadata.mode as ResolvedConfig['mode']) ?? (fileConfig.mode as ResolvedConfig['mode']);

  const config = {
    serviceName: options.serviceName ?? envMetadata.serviceName ?? fileConfig.serviceName ?? '',
    environment: options.environment ?? envMetadata.environment ?? fileConfig.environment,
    namespace: options.namespace ?? envMetadata.namespace ?? fileConfig.namespace,
    vendor: options.vendor ?? envMetadata.vendor ?? fileConfig.vendor ?? '',
    mode: mode as ResolvedConfig['mode'],
    metricPrefix: options.metricPrefix ?? envMetadata.metricPrefix ?? fileConfig.metricPrefix ?? 'temporal_',
    globalTags: mergedTags,
    exportInterval: options.exportInterval ?? envMetadata.exportInterval ?? fileConfig.exportInterval ?? '30s',
    ...mergedCredentials,
  } as ResolvedConfig;

  if (config.serviceName) {
    config.globalTags = { app_service: config.serviceName, ...config.globalTags };
    if (config.environment) config.globalTags.environment = config.environment;
    if (config.namespace) config.globalTags.app_namespace = config.namespace;
  }

  return { config, loadTimeMs: Date.now() - startTime, modeDefaulted: mode === undefined };
}
