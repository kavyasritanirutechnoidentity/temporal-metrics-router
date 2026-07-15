# Contributing

Thank you for considering a contribution to `@kavyasritaniru/metrics-router`.

## Getting started

```bash
pnpm install
pnpm test
pnpm build
```

## Workflow

1. Open an issue to discuss large changes before opening a PR.
2. Fork the repo and create a feature branch.
3. Run `pnpm test`, `pnpm lint`, and `pnpm typecheck`.
4. Add tests for new functionality.
5. Update `README.md` and `docs/` if user-facing behavior changes.
6. Update `CHANGELOG.md` under the `Unreleased` section.
7. Open a PR with a clear description and link to the issue.

## Code style

- Prettier is configured in `.prettierrc`.
- Run `pnpm format` before committing.
- Keep public API surface small and backward compatible.
- Prefer minimal, focused changes.

## Adding a vendor

Vendors are implemented by satisfying the `MetricsVendor` interface and registering a `VendorPlugin` with the `VendorRegistry`.

See `src/vendors/built-in/prometheus.ts` for the simplest example.

## Testing

Tests use Vitest. Run `pnpm test` or `pnpm test:watch`.

Use `pnpm test:coverage` for coverage.

## Release

Releases are automated with `semantic-release` on the `master` branch. Do not bump the version manually.
