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

`firebase login` must be authenticated as an account with access to the `daywell-fasting` project. `firebase.json` serves `dist/` with `cleanUrls` so routes such as `/history` and `/plans` resolve to their static HTML files. No Cloud Functions or billing plan are needed.

## Verification

```bash
npm run typecheck
npm test -- --coverage=false
npm run lint
npx expo export --platform web
```

Notification permissions and exact background behavior require a physical iOS or Android device. Expo Go can preview the UI; native notification behavior should be checked in a development build.

