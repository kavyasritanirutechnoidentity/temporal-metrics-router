# Changelog

All notable changes to this project will be documented in this file.

## 0.1.0 (2026-07-15)

### Added

- Production-ready plugin/vendor registry with built-in support for Prometheus, Dynatrace OTel, Dynatrace OneAgent, and Sumo Logic OTel.
- Zod-based configuration validation and normalization.
- Config source hierarchy: code options > environment variables > `.env` file > JSON/YAML config file > defaults.
- Structured logging interface with `ConsoleLogger`, `NoopLogger`, and custom logger support.
- Diagnostics interface and `DefaultDiagnostics` with initialization timing, config load timing, validation failures, and plugin counts.
- Custom error classes: `MetricsRouterError`, `InvalidVendorError`, `ConfigurationError`, `AuthenticationError`, `ValidationError`, `RegistrationError`.
- CLI tool `generate-collector-config` for sidecar Collector YAML generation.
- Comprehensive test suite using Vitest.
- CI/CD workflows for lint/test/build and automated release.
- Documentation: README, architecture guide, production checklist, roadmap, migration guide, and API reference.

### Changed

- Package name `@kavyasritaniru/metrics-router`.
- Modern TypeScript build with `tsup` for ESM/CJS and `.d.ts` declarations.
- `Runtime.install()` singleton detection for correct Temporal telemetry wiring.

### Fixed

- Prometheus metrics endpoint not installed when `Runtime.instance()` returned an existing singleton.
- Sidecar shebang duplication in CLI build.

## 0.0.1

- Initial prototype.
