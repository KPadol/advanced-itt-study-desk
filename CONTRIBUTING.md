# Contributing to Advanced ITT Study Desk

Thanks for helping improve this study workspace for ICAI Advanced ITT students!

## Ways to Contribute

- **Curriculum accuracy & errata** — report or fix syllabus mismatches, broken printed page offsets, or official answer-key discrepancies against the January 2025 ICAI modules.
- **Interactive labs & Python tasks** — propose new synthetic audit/forensic workpapers, practice cases, or output-graded Python exercises.
- **Bug fixes & accessibility** — improve keyboard navigation, dark mode contrast, print/cheat-sheet layout, or mobile usability.
- **Documentation** — clarify setup steps, emulator instructions, or code comments.

## Reporting Bugs & Requesting Features

- Use the [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) template for reproducible defects.
- Use the [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) template for new features or curriculum additions.
- Use [GitHub Discussions](https://github.com/KPadol/advanced-itt-study-desk/discussions) for questions or early-stage ideas.
- **Never open a public issue for security vulnerabilities.** Follow [SECURITY.md](./SECURITY.md) instead.

## Local Setup

### Prerequisites

- Node.js `>= 24` (matches [`.nvmrc`](./.nvmrc))
- npm
- Java `>= 21` and Firebase CLI (only needed if running local Auth & Firestore emulators)

### Install, Run & Verify

```sh
git clone https://github.com/KPadol/advanced-itt-study-desk.git
cd advanced-itt-study-desk
npm ci
cp .env.example .env.local   # fill in your Firebase web config values
npm run dev
```

To test authentication and Firestore security rules locally with emulators:

```sh
firebase emulators:start --only auth,firestore --project demo-advanced-itt
npm run dev:emulator
```

Before opening a pull request, verify both type-checking and the production bundle:

```sh
npm run check
npm run build
```

### Adding or Updating Syllabus Units

Define chapters, question banks, and source references in `src/data/units/`, register the unit in [src/data/syllabus-registry.ts](src/data/syllabus-registry.ts), and place interactive simulators in `src/components/interactive/`. Use only synthetic values for new case data.

## Branch & PR Workflow

1. Fork the repository and create a branch from `main` (for example, `feat/unit-lab-filter` or `fix/page-offset`).
2. Follow **Conventional Commits**:
   - `feat: add net-worth variance hint`
   - `fix: align module 2 chapter page offset`
   - `docs: clarify emulator Java version`
   - `chore: update Vite dependencies`
   - `refactor: simplify duel room state`
3. Open a pull request against `main` using the [Pull Request template](.github/PULL_REQUEST_TEMPLATE.md).

## Code Style & Versioning

- Formatting follows [`.editorconfig`](./.editorconfig) (UTF-8, LF line endings, 2-space indentation).
- TypeScript checks are enforced in strict mode via [`tsconfig.json`](./tsconfig.json) (`npm run check`).
- Releases follow [Semantic Versioning](https://semver.org/).

## Review Process & Issue Labels

Pull requests require passing GitHub Actions CI checks (`npm run check` and `npm run build`) and maintainer review before squash-merging into `main`.

Common repository labels:
- `bug`, `enhancement`, `documentation`
- `good first issue`, `help wanted`
- `needs-triage`, `needs-repro`, `blocked`, `wontfix`
- `breaking change`, `dependencies`, `skip-changelog`

## Code of Conduct

All contributors are expected to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
