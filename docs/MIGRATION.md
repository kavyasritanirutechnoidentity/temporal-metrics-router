# Migration Guide

## 0.0.x → 0.1.0

Version 0.1.0 is a major refactor. Most old code paths continue to work, but the package entry point and configuration loader changed significantly.

### Breaking changes

- The old `resolveConfig()` and `env.ts` modules have been removed. Use `resolveTelemetry()` or `createMetricsRouter()`.
- `metricsRouterOptions` now uses `configSource` as a union of `'env'` or `VendorCredentials`. The old environment-only loader is replaced by a config hierarchy.
- `RoutingMode` is now `'direct' | 'collector' | 'sidecar'`. Some vendors have stricter mode checks.
- `VendorRegistry` is now the public plugin API; `registerVendor()` and `getVendor()` are exported.
- Test suite moved from `test/run.ts` to `vitest`.

### Recommended migration

Before:

```typescript
import { resolveConfig } from '@kavyasritaniru/metrics-router';
const config = resolveConfig({ serviceName: 'svc', vendor: 'prometheus' });
```

After:

```typescript
import { createMetricsRouter } from '@kavyasritaniru/metrics-router';
const router = createMetricsRouter({ serviceName: 'svc', vendor: 'prometheus', configSource: {} });
router.install();
```

For details, see [`README.md`](../README.md).
