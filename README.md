<p align="center">
  <img src="Adv-ITT-Logos/04-terminal-core-icon.svg" width="80" alt="Advanced ITT Study Desk Icon" />
</p>

<h1 align="center">Advanced ITT Study Desk</h1>

<p align="center">
  An interactive study platform for the ICAI AICITSS Advanced Information Technology Training course. It combines financial investigation workpapers, exam practice, browser-based Python and two-player quizzes in one learning workspace.
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <a href="https://github.com/KPadol/advanced-itt-study-desk/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/KPadol/advanced-itt-study-desk/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="./.nvmrc"><img alt="Node 24+" src="https://img.shields.io/badge/node-%3E%3D24-brightgreen.svg" /></a>
  <a href="./CONTRIBUTING.md"><img alt="PRs Welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" /></a>
</p>

<p align="center">
  <a href="https://advanced-itt-study-desk.pages.dev/">Live App</a> ·
  <a href="#features">Features</a> ·
  <a href="#local-development">Quick Start</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a> ·
  <a href="./SECURITY.md">Security</a>
</p>

<p align="center">
  <img src="assets/social-preview.png" alt="Advanced ITT Study Desk overview" width="720" />
</p>

## Features

- **All 40 chapters** across eight units, with visual summaries, cheat sheets that print one chapter per page as a full unit, and links to the unit and chapter openings in the ICAI PDFs.
- **15-day training tracker** with a private day book and saved entries available directly from the calendar.
- **Training Buddy** rooms for two students to share daily check-ins across devices.
- **Hands-on practice** for every chapter with fictional case data, tasks and worked answers, plus interactive workpapers, simulators and the Python playground.
- **MCQ Arena** with a searchable question bank across all units, 592 textbook questions you can answer on the site, original practice, score history, and a 100-question, 120-minute mock.
- **Python playground** with 240 output-graded finance and audit tasks across five levels, syntax highlighting, multiple editor tabs, a terminal, `.py` import and export, and a 24-topic searchable Markdown handbook.
- **Friends** with username-based requests, private chats, and sharing for Python files, saved notes, day-book entries and study links.
- **Study Duel** with pass-and-play on one device and private, two-player Firebase rooms covering either or both modules.
- **Student accounts** with email or Google sign-in, unique usernames, and private synced progress, notes, links, and theme preferences.

This independent study project follows the January 2025 ICAI materials. The [official Module 1 PDF](https://www.icaionlineregistration.org/usermanuals/aicitss_module_1.pdf) and [official Module 2 PDF](https://www.icaionlineregistration.org/usermanuals/aicitss_module_2.pdf) are optional references. Textbook drills show their questions and choices on the site and use the published answer keys where available. Hands-on cases and written answer outlines were drafted with Gemini 4 Neon High in Google AI Studio.

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, CodeMirror, Pyodide, Firebase Authentication and Cloud Firestore. The [production site](https://advanced-itt-study-desk.pages.dev/) is hosted on Cloudflare Pages.

## Local development

### Prerequisites

- Node.js `>= 24` (pinned in [`.nvmrc`](./.nvmrc))
- npm
- Java `>= 21` and Firebase CLI (for local Auth and Firestore emulators)

### Install & run

```sh
npm ci
cp .env.example .env.local   # fill in your Firebase web config values
npm run dev
```

### Type-check & build

```sh
npm run check
npm run build
```

The workspace requires a signed-in student account and a unique username. Firestore stores progress for that account. Firebase remembers the student’s sign-in across page reloads and browser restarts until sign-out. Python runs in an isolated worker using the packaged Pyodide runtime. Optional scientific packages download from Pyodide’s package CDN. Python task completion syncs to the student account. Editor drafts stay in memory until exported or shared. Study Duel supports two players on one device and room-code play across devices.

To test sign-in and Firestore rules locally, start the Firebase CLI emulators in one terminal and Vite in another. Use Java 21 or later for the Firestore emulator. The `demo-` project ID keeps the emulator tests separate from live Firebase projects.

```sh
firebase emulators:start --only auth,firestore --project demo-advanced-itt
npm run dev:emulator
```

## Git and Cloudflare Pages setup

1. Connect this GitHub repository in Cloudflare Pages. Set the production branch to `main`, the build command to `npm run build:netlify`, and the output directory to `dist`. Vite copies `public/_headers` into the deployment so the isolated Python worker can load its static assets.
2. Enable Email/Password and Google in Firebase Authentication and create Firestore in the dedicated `advittplayground` project. Deploy the access rules with `firebase deploy --only firestore:rules --project advittplayground`.
3. Set all four variables from `.env.example` in the Pages build environment using the Firebase web app configuration. Add the Pages hostname to Firebase Authentication’s authorized domains.

The four `VITE_FIREBASE_*` values are client configuration. Keep service-account JSON, private keys and personal access tokens outside the app, repository and Pages frontend environment.

For new units, define chapters, question banks and source references in `src/data/units`, register them in [`src/data/syllabus-registry.ts`](./src/data/syllabus-registry.ts), and add any custom lab in `src/components/interactive`. The dashboard, search, routing and progress use the same registry.

## Project structure

```text
.
├── .github/                  # CI workflow, Dependabot, issue and PR templates
├── Adv-ITT-Logos/            # App favicon icon (04-terminal-core-icon.svg)
├── assets/                   # Social preview artwork (SVG and 1280x640 PNG)
├── public/                   # Static deployment headers (_headers for Pyodide CORS)
├── scripts/                  # Build-time environment validation (check-deploy-env.mjs)
├── src/
│   ├── app/                  # Pages, routing, Firebase Auth/sync, Training Buddy, Friends
│   ├── assets/               # Embedded dashboard artwork and auth button icon
│   ├── components/           # Interactive labs, CodeMirror/Pyodide IDE, Quiz, Duel, UI shell
│   ├── data/                 # Syllabus registry, unit packs, question banks, Python tasks
│   └── styles/               # Editorial design system and Python studio stylesheets
├── Unit-Summary-Prompts.md   # Source prompts used to author unit study packages
├── firebase.json             # Local Auth and Firestore emulator configuration
├── firestore.rules           # Firestore security rules for profiles, progress, sharing, duels
├── index.html                # App entry HTML, favicon, and OpenGraph metadata
└── vite.config.ts            # Vite + Tailwind + Pyodide static-copy build config
```

## Dashboard artwork

`src/assets/ledger.webp` was generated with the built-in ImageGen tool and converted to WebP for the app.

<details><summary>Image prompt</summary>

Create a wide editorial still-life photograph for the right portion of a sophisticated forensic-accounting student dashboard hero. Landscape 3:2 composition. A dark deep forest green (#102b27) matte studio desk, with an open antique accounting ledger at the right side, beige finely ruled sheets with extremely subtle illegible handwritten numeric entries, a circular brass-handled magnifying glass resting over one section of the ledger and a dark brass pen. Side-lit with gentle warm gold and cream highlights and downward shadows. The left third is uninterrupted very dark forest green negative space, with a natural fade to shadow. Editorial book-cover grade, restrained, sophisticated, realistic paper grain, not glossy and no clutter. Use only these objects. No labels, no text overlays, no badges, no borders, no modern computers, no people. Keep the center of the photo dark green and the main subject concentrated in the right half.

</details>

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before opening a pull request. Questions and ideas belong in [GitHub Discussions](https://github.com/KPadol/advanced-itt-study-desk/discussions), and security issues should follow [SECURITY.md](./SECURITY.md).

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for details.
