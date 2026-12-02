# Advanced ITT Study Desk

An interactive study platform for the ICAI AICITSS Advanced Information Technology Training course. It combines financial investigation workpapers, exam practice, browser-based Python and two-player quizzes in one learning workspace.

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

```sh
npm ci
npm run dev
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

For new units, define chapters, question banks and source references in `src/data/units`, register them in `src/data/syllabus-registry.ts`, and add any custom lab in `src/components/interactive`. The dashboard, search, routing and progress use the same registry.

## Dashboard artwork

`src/assets/ledger.webp` was generated with the built-in ImageGen tool and converted to WebP for the app.

<details><summary>Image prompt</summary>

Create a wide editorial still-life photograph for the right portion of a sophisticated forensic-accounting student dashboard hero. Landscape 3:2 composition. A dark deep forest green (#102b27) matte studio desk, with an open antique accounting ledger at the right side, beige finely ruled sheets with extremely subtle illegible handwritten numeric entries, a circular brass-handled magnifying glass resting over one section of the ledger and a dark brass pen. Side-lit with gentle warm gold and cream highlights and downward shadows. The left third is uninterrupted very dark forest green negative space, with a natural fade to shadow. Editorial book-cover grade, restrained, sophisticated, realistic paper grain, not glossy and no clutter. Use only these objects. No labels, no text overlays, no badges, no borders, no modern computers, no people. Keep the center of the photo dark green and the main subject concentrated in the right half.

</details>
