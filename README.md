# Advanced ITT Study Desk

An interactive study platform for the ICAI AICITSS Advanced Information Technology Training course. It combines financial investigation workpapers, exam practice, browser-based Python and two-player quizzes in one learning workspace.

## Features

- **All 40 chapters** across eight units, with visual summaries, cheat sheets that print one chapter per page as a full unit, and links to the unit and chapter openings in the ICAI PDFs.
- **15-day training tracker** with a private day book and saved entries available directly from the calendar.
- **Training Buddy** rooms for two students to share daily check-ins across devices.
- **Interactive labs** for Net Worth Theory, evidence integrity, automation ROI, ERP matching and audit policies, Power Query transforms, and KNIME node execution.
- **MCQ Arena** with a searchable question bank across all units, 592 source-linked textbook questions, original practice, score history, and a 100-question, 120-minute mock.
- **Python playground** with bundled Python, runnable audit challenges, optional NumPy, Pandas and Matplotlib packages, and inline chart output.
- **Study Duel** with pass-and-play on one device and private, two-player Firebase rooms covering either or both modules.
- **Student accounts** with email or Google sign-in, unique usernames, and private synced progress, notes, links, and theme preferences.

This independent study project follows the January 2025 ICAI materials. Lessons link to the [official Module 1 PDF](https://www.icaionlineregistration.org/usermanuals/aicitss_module_1.pdf) and [official Module 2 PDF](https://www.icaionlineregistration.org/usermanuals/aicitss_module_2.pdf). The textbook drills link to the original printed questions and use the supplied answer keys where available. Study notes, simulations and original practice are provided for revision and use synthetic lab data.

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Pyodide, Firebase Authentication and Cloud Firestore. The repository includes a Netlify build configuration.

## Local development

```sh
npm ci
npm run dev
npm run build
```

The workspace requires a signed-in student account and a unique username. Firestore stores progress for that account. Firebase remembers the student’s sign-in across page reloads and browser restarts until sign-out. The Python playground runs standard-library Python in a Web Worker using the packaged Pyodide runtime. Scientific wheels are loaded on first use from Pyodide’s package CDN. Study Duel supports two players on one device and room-code play across devices.

To test sign-in and Firestore rules locally, start the Firebase CLI emulators in one terminal and Vite in another. Use Java 21 or later for the Firestore emulator. The `demo-` project ID keeps the emulator tests separate from live Firebase projects.

```sh
firebase emulators:start --only auth,firestore --project demo-advanced-itt
npm run dev:emulator
```

## Git and Netlify setup

1. Import this GitHub repository into Netlify. `netlify.toml` builds into `dist`.
2. Enable Email/Password and Google in Firebase Authentication and create Firestore in the dedicated `advittplayground` project. Deploy the access rules with `firebase deploy --only firestore:rules --project advittplayground`.
3. Set all four variables from `.env.example` in the Netlify build environment using the Firebase web app config. Add the Netlify hostname to Firebase Authentication’s authorized domains and deploy. Verify both sign-in methods, username registration, cloud progress and online rooms.

The four `VITE_FIREBASE_*` values are client configuration. Keep service-account JSON, private keys and personal access tokens outside the app, repository and Netlify frontend environment.

For new units, define chapters, question banks and source references in `src/data/units`, register them in `src/data/syllabus-registry.ts`, and add any custom lab in `src/components/interactive`. The dashboard, search, routing and progress use the same registry.

## Dashboard artwork

`src/assets/ledger.webp` was generated with the built-in ImageGen tool and converted to WebP for the app.

<details><summary>Image prompt</summary>

Create a wide editorial still-life photograph for the right portion of a sophisticated forensic-accounting student dashboard hero. Landscape 3:2 composition. A dark deep forest green (#102b27) matte studio desk, with an open antique accounting ledger at the right side, beige finely ruled sheets with extremely subtle illegible handwritten numeric entries, a circular brass-handled magnifying glass resting over one section of the ledger and a dark brass pen. Side-lit with gentle warm gold and cream highlights and downward shadows. The left third is uninterrupted very dark forest green negative space, with a natural fade to shadow. Editorial book-cover grade, restrained, sophisticated, realistic paper grain, not glossy and no clutter. Use only these objects. No labels, no text overlays, no badges, no borders, no modern computers, no people. Keep the center of the photo dark green and the main subject concentrated in the right half.

</details>
