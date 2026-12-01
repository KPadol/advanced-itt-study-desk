# Advanced ITT Study Desk

An interactive study platform for the ICAI AICITSS Advanced Information Technology Training course. It combines financial investigation workpapers, exam practice, browser-based Python and two-player quizzes in one learning workspace.

## Features

- **Interactive study workspace** with editable financial workpapers, chapter search, rapid-revision flashcards and a 15-day progress tracker.
- **MCQ practice** with 18 textbook questions and 10 additional questions, timed sessions, explanations with page references and saved exam traps.
- **Python playground** with a bundled Pyodide runtime, audit challenges and a Web Worker that keeps code execution responsive.
- **Study Duel** with pass-and-play on one device and private, two-player Firebase rooms.
- **Student accounts** with Firebase Authentication and Firestore rules that isolate each student's synced progress.

The implemented study content covers Module 1, Unit 1, Forensic Accounting and Fraud Detection. The syllabus lists seven further units for future expansion. Textbook material is attributed to ICAI. This is an independent study project.

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Pyodide, Firebase Authentication and Cloud Firestore. The repository includes a Netlify build configuration.

## Local development

```sh
npm ci
npm run dev
npm run build
```

The local guest mode stores progress in the browser. Students who sign in see progress for their account only. Guest progress stays on the device and is separate from account progress. The Python playground runs standard-library Python in a browser worker using the Pyodide runtime packaged with the app. Study Duel supports two players on one device and, with Firebase configured, room-code play across devices.

To test sign-in and Firestore rules locally, start the Firebase CLI emulators in one terminal and Vite in another. Use Java 21 or later for the Firestore emulator. The `demo-` project ID keeps the emulator tests separate from live Firebase projects.

```sh
firebase emulators:start --only auth,firestore --project demo-advanced-itt
npm run dev:emulator
```

## Future Git and Netlify setup

1. Use the dedicated `advittplayground` Firebase project and its registered web app. Enable Email/Password under Authentication if needed and create its Cloud Firestore database. Deploy this workspace's rules with `firebase deploy --only firestore:rules --project advittplayground`.
2. Push the app source to the intended Git repository and connect that repository in Netlify. `netlify.toml` builds the site into `dist` and checks that the Firebase settings are present.
3. Set the four variables from `.env.example` in Netlify's build environment using the Firebase web app config. Add the final Netlify hostname to Firebase Authentication's authorized domains and deploy. Verify account creation, sign-in, password reset and cross-device progress on the deployed site.

The four `VITE_FIREBASE_*` values are client configuration. Keep service-account JSON, private keys and personal access tokens outside the app, repository and Netlify frontend environment.

For new units, define chapters, question banks and source references in `src/data/units`, register them in `src/data/syllabus-registry.ts`, and add any custom lab in `src/components/interactive`. The dashboard, search, routing and progress use the same registry.

## Dashboard artwork

`src/assets/ledger.webp` was generated with the built-in ImageGen tool and converted to WebP for the app.

<details><summary>Image prompt</summary>

Create a wide editorial still-life photograph for the right portion of a sophisticated forensic-accounting student dashboard hero. Landscape 3:2 composition. A dark deep forest green (#102b27) matte studio desk, with an open antique accounting ledger at the right side, beige finely ruled sheets with extremely subtle illegible handwritten numeric entries, a circular brass-handled magnifying glass resting over one section of the ledger and a dark brass pen. Side-lit with gentle warm gold and cream highlights and downward shadows. The left third is uninterrupted very dark forest green negative space, with a natural fade to shadow. Editorial book-cover grade, restrained, sophisticated, realistic paper grain, not glossy and no clutter. Use only these objects. No labels, no text overlays, no badges, no borders, no modern computers, no people. Keep the center of the photo dark green and the main subject concentrated in the right half.

</details>
