/**
 * Supported metrics backends. Every profile ultimately resolves to one of the
 * two shapes the Temporal Core SDK actually understands:
 *   - { prometheus: { bindAddress } }   (pull / scrape)
 *   - { otel: { url, headers } }        (push, gRPC OTLP)
 *
 * "dynatrace-oneagent" is the odd one out: OneAgent captures process metrics
 * automatically and also exposes a local OTLP ingest endpoint, so we still
 * emit an `otel` config, just pointed at localhost instead of Dynatrace SaaS.
 */
export type Vendor = 'prometheus' | 'sumologic-otel' | 'dynatrace-otel' | 'dynatrace-oneagent';

/**
 * How metrics get from this process to the vendor:
 *   - 'direct'    : worker pushes OTLP straight to the vendor's public ingest endpoint
 *   - 'collector' : worker pushes OTLP to a local/remote OpenTelemetry Collector,
 *                   which is responsible for forwarding to the vendor
 *   - 'sidecar'   : same as 'collector', but this library also generates the
 *                   Collector config file for a sidecar container, so you don't
 *                   hand-write the exporter section
 *
 * Prometheus ignores this setting — it's always pull-based.
 */
export type RoutingMode = 'direct' | 'collector' | 'sidecar';

export type ConfigSource = 'env' | VendorCredentials;

/** Explicit credentials/endpoints, used when configSource !== 'env'. */
export interface VendorCredentials {
  /** Required for 'direct' or 'collector' modes against otel-based vendors. */
  otlpEndpoint?: string;
  /** e.g. Dynatrace API token, Sumo Logic HTTP collector auth header value. */
  apiToken?: string;
  /** Extra static headers merged into the OTLP exporter, if any. */
  headers?: Record<string, string>;
  /** Prometheus scrape bind address, e.g. '0.0.0.0:9464'. */
  prometheusBindAddress?: string;
  /** Sidecar collector's local OTLP listener, e.g. 'grpc://localhost:4317'. */
  collectorUrl?: string;
}

export interface MetricsRouterOptions {
  /** Sets the `service.name` resource attribute / Prometheus job-ish identity. */
  serviceName: string;
  environment?: string;
  /** Free-form grouping label, added to globalTags as `namespace`. */
  namespace?: string;
  vendor: Vendor;
  /** @default 'collector' for otel vendors, ignored for 'prometheus' */
  mode?: RoutingMode;
  /** @default 'env' */
  configSource?: ConfigSource;
  /** @default 'temporal_' */
  metricPrefix?: string;
  globalTags?: Record<string, string>;
  /** How often to push metrics when using an otel exporter. @default '30s' */
  exportInterval?: string;
}

/** The shape Runtime.install() actually accepts for telemetryOptions.metrics. */
export type ResolvedMetricsExporter =
  | {
      prometheus: {
        bindAddress: string;
      };
    }
  | {
      otel: {
        url: string;
        headers?: Record<string, string>;
        metricsExportInterval?: string;
      };
    };

export interface ResolvedTelemetry {
  metrics: ResolvedMetricsExporter;
  metricPrefix: string;
  globalTags: Record<string, string>;
}
