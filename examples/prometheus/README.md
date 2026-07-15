# Prometheus example

This worker exposes a Prometheus scrape endpoint at `0.0.0.0:9464/metrics`.

```bash
pnpm install
pnpm exec tsx worker.ts
```

Visit `http://localhost:9464/metrics` in a browser or with `curl`.
