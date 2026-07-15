import { z } from 'zod';

const durationRegex = /^(\d+)(s|m|h|d)$/;

export const exportIntervalSchema = z
  .string()
  .regex(durationRegex, 'exportInterval must be a duration string like "30s", "1m", "1h", or "1d"')
  .optional()
  .default('30s');

export const metricPrefixSchema = z
  .string()
  .min(1, 'metricPrefix cannot be empty')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_]*_$/, 'metricPrefix must end with an underscore, e.g. "temporal_"')
  .optional()
  .default('temporal_');

export const endpointSchema = z
  .string()
  .regex(/^(grpc|http|https):\/\/.+/, 'endpoint must start with grpc://, http://, or https://');

export const headersSchema = z.record(z.string(), z.string()).optional();

export const credentialsSchema = z.object({
  otlpEndpoint: endpointSchema.optional(),
  apiToken: z.string().min(1).optional(),
  headers: headersSchema,
  prometheusBindAddress: z.string().min(1).optional(),
  collectorUrl: endpointSchema.optional(),
});

export const routingModeSchema = z.enum(['direct', 'collector', 'sidecar']);
export const resolvedRoutingModeSchema = routingModeSchema.default('collector');

export const globalTagsSchema = z.record(z.string(), z.string()).optional().default({});

export const metricsRouterOptionsSchema = z.object({
  serviceName: z.string().min(1, 'serviceName is required'),
  environment: z.string().optional(),
  namespace: z.string().optional(),
  vendor: z.string().min(1, 'vendor is required'),
  mode: routingModeSchema.optional(),
  configSource: z.union([z.literal('env'), credentialsSchema]).optional(),
  metricPrefix: metricPrefixSchema,
  globalTags: globalTagsSchema,
  exportInterval: exportIntervalSchema,
  logger: z.any().optional(),
  dotenv: z.union([z.boolean(), z.string()]).optional(),
  configFile: z.union([z.boolean(), z.string()]).optional(),
  envPrefix: z.string().optional(),
  plugins: z.array(z.any()).optional(),
});

export const resolvedConfigSchema = z.object({
  serviceName: z.string().min(1, 'serviceName is required'),
  environment: z.string().optional(),
  namespace: z.string().optional(),
  vendor: z.string().min(1, 'vendor is required'),
  mode: resolvedRoutingModeSchema,
  metricPrefix: metricPrefixSchema,
  globalTags: globalTagsSchema,
  exportInterval: exportIntervalSchema,
  otlpEndpoint: endpointSchema.optional(),
  apiToken: z.string().min(1).optional(),
  headers: z.record(z.string(), z.string()).optional().default({}),
  prometheusBindAddress: z.string().min(1).optional(),
  collectorUrl: endpointSchema.optional(),
});

export type MetricsRouterOptionsInput = z.input<typeof metricsRouterOptionsSchema>;
export type ResolvedConfigInput = z.input<typeof resolvedConfigSchema>;
