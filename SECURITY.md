# Security Policy

## Supported Versions

Security fixes apply to the active `main` branch and the current live deployment.

| Version | Supported |
| ------- | --------- |
| `main` (`0.x`) | ✅ |

## Reporting a Vulnerability

**Do not open a public issue for security reports.**

Please report security vulnerabilities privately through GitHub's
[Private Vulnerability Reporting](https://github.com/KPadol/advanced-itt-study-desk/security/advisories/new)
portal. Include:

- A clear description of the issue and affected component (for example, Firestore rules, client auth flow, or Pyodide worker isolation)
- Steps to reproduce or a minimal proof of concept
- Potential impact on student accounts or data

### Response & Disclosure Policy

- **Acknowledgment SLA:** Reports are acknowledged within **3 business days**.
- **Coordinated Disclosure:** Please allow time for a fix and rules deployment before publishing details publicly. Once patched, reporters are credited if desired.

## Architecture Note on Firebase Client Config

The `VITE_FIREBASE_*` environment variables (`.env.example`) are public Firebase
web app identifiers embedded in the client bundle. Access control is enforced
server-side via [`firestore.rules`](./firestore.rules) and Firebase Authentication.
Service-account JSON files, admin credentials, and deployment tokens must never
be committed to the repository.
