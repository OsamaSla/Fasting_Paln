# Daywell

Daywell is a local first intermittent fasting tracker for iOS and Android. It is built with Expo, React Native, TypeScript, and Expo Router.

## Included in the MVP

- Timestamp based fasting timer that survives backgrounding and app restarts.
- Fasting plans: 12:12, 14:10, 16:8, 18:6, 20:4, OMAD, 24 hour, 5:2, and custom duration.
- Streak tracking with a Joker Day that bridges one missed day.
- Local reminder scheduling for halfway and goal milestones.
- Water and weight check-ins with notes.
- Body measurements (weight, waist, body fat, body water, muscle, bone mass) with a progress chart and per-entry delete.
- Local meal and calorie logging, recipe cards, and food scan integration placeholders.
- Fast history with edit and delete actions.
- English, Hebrew, and Arabic UI copy. Hebrew and Arabic use right to left layout.
- Onboarding, light/dark/system appearance, notification preferences, and a paywall placeholder.
- Clipboard backup export and import, plus CSV export of weight and body measurements (always kilograms/centimeters).
- Account registration/sign-in (Firebase Auth, email + password) with per-user data stored in Firestore at `users/{uid}`; data is kept per account. Signed-out use stores data locally; routes are not currently restricted to signed-in users.
- A "Special occasion" completed one-off fast for today with HH:MM (24-hour) start/end times, separate from the selected plan and active timer. End must follow start and cannot be in the future. Successful saves open History; failed saves retain the form for retry.
- Edge-to-edge Android layout with safe-area insets, keyboard handling, and layouts checked at Galaxy S26 (411x891 dp) and 360x740 dp widths.
- Android application id: `com.daywell.fasting` (Expo SDK 58).

## Run locally

```bash
npm install
npm run start
```

For a browser preview:

```bash
npm run web
```

## Android build

Connect an Android phone with USB debugging enabled or start an emulator, then run:

```bash
npm run android
```

For an installable development build without a local Android SDK:

```bash
npx eas-cli@latest build --platform android --profile development
```

The current MVP provides a Health Connect integration seam and food scan placeholders. Native Health Connect, barcode/AI scanning, and home screen widgets require their own Android development build integrations.

## Web deploy (Firebase Hosting)

The web build uses Expo Router static output (`web.output: "static"` in `app.json`), which writes one HTML file per route to `dist/`. It is deployed to Firebase Hosting project `daywell-fasting`:

- Live URL: https://daywell-fasting.web.app
- GitHub repo: https://github.com/OsamaSla/Fasting_Paln (`main` branch)

To redeploy:

```bash
npx expo export --platform web
firebase deploy --only hosting
```

`firebase login` must be authenticated as an account with access to the `daywell-fasting` project. `firebase.json` serves `dist/` with `cleanUrls` so routes such as `/history` and `/plans` resolve to their static HTML files. HTML routes are served with `Cache-Control: no-cache` so redeploys are visible immediately; hashed JS/CSS assets get a 1 year immutable cache. Firestore rules (`firestore.rules`) allow each authenticated user to read/write only their own `users/{uid}` document. No Cloud Functions or billing plan are needed.

## GitHub Pages deploy

The same static web build is also published to GitHub Pages at https://osamasla.github.io/Fasting_Paln/ by `.github/workflows/deploy-pages.yml` on every push to `main` (or manual `workflow_dispatch`). The repository's **Settings → Pages → Build and deployment → Source** must be set to **GitHub Actions**.

Because a project site is served under `/Fasting_Paln/`, the workflow sets `EXPO_BASE_URL=/Fasting_Paln` before running `expo export --platform web`; `app.config.ts` turns that into `experiments.baseUrl`. For root-hosted deploys (Firebase, local preview) leave `EXPO_BASE_URL` unset.

To reproduce the GitHub Pages build locally for `/Fasting_Paln`:

```bash
EXPO_BASE_URL=/Fasting_Paln npx expo export --platform web
```

Note: GitHub Pages on the GitHub Free plan requires a public repository, and the published site is public. Keep the repository public for Pages, or use Firebase Hosting (deployed locally from a private repo) if the code must stay private.

## Verification

```bash
npm run typecheck
npm test -- --coverage=false
npm run lint
npx expo export --platform web
```

Notification permissions and exact background behavior require a physical iOS or Android device. Expo Go can preview the UI; native notification behavior should be checked in a development build.

