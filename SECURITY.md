# Security Policy

## Supported versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |
| < 0.1.0 | :x:                |

## Reporting a vulnerability

If you discover a security issue, please send a private email to `kavyasritanirutechnoidentity@gmail.com` with the details. Do not open a public issue.

We will acknowledge receipt within 48 hours and aim to provide a fix or mitigation within 14 days.

## Security considerations

- API tokens and sensitive credentials are masked in `startupReport()` and `healthCheck()` output.
- The library does not bundle or store credentials.
- Config files and `.env` files should be protected with appropriate file-system permissions.
