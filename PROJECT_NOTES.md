# PROJECT NOTES — Daywell
Last verified: 2026-12-20, commit 1949461 (main)

## 1. What this is (product, users, live URLs, repo, external services)
- Local-first intermittent fasting tracker MVP, branded Daywell (Android-first).
- GitHub repo: `https://github.com/OsamaSla/Fasting_Paln` (public, branch `main`; git user configured as `OsamaSla <osama.sla@gmail.com>`).
- Live Firebase web app: `https://daywell-fasting.web.app` on Firebase Hosting (project `daywell-fasting`, created 2026-12-20, Spark plan, no Functions; root-hosted build).
- Firebase Auth (email/password sign-up/sign-in) gates the app: the account screen is the entry point until a user signs in; data is stored per user in Firestore at `users/{uid}/appData` (see `src/services/firebase.ts`, `src/context/AuthContext.tsx`, `src/data/cloudRepository.ts`). Firestore rules (`firestore.rules`) allow each user to read/write only their own document path.
- Live GitHub Pages app: `https://osamasla.github.io/Fasting_Paln/` (project site under `/Fasting_Paln/`, deployed by `.github/workflows/deploy-pages.yml`; Pages `build_type` set to `workflow`).
- Repo is public (required for GitHub Pages on the Free plan unless the account has Pro); no APK/AAB has been built or published.
- Entitlement and cloud-sync seams are still planned interfaces only.
- Product identity is Daywell; generated BodyFast metadata was removed from `app.json`, package metadata, and the lockfile.
- BodyFast Play reference: `https://play.google.com/store/apps/details?id=com.bodyfast` (BodyFast GmbH). Used as behavior/visual reference only; no BodyFast code or assets copied.

## 2. Stack & versions + surprising config flags
- Expo SDK 58 (`expo ~58.1.4`), React Native 0.88.2, React 19.3.0, TypeScript ~6.0.3, Expo Router ~58.1.1.
- `expo-sqlite/kv-store` backs the local repository on native; web uses `localStorage` (`daywell.app.v1`).
- `react-native-safe-area-context ~5.11.1` provides `SafeAreaView`/`useSafeAreaInsets`; `expo-router` already mounts `SafeAreaProvider`, so no manual provider is needed.
- `react-native-svg 15.16.0` draws the timer ring and the body-progress chart.
- `web.output: "static"` in `app.json` (changed from `"server"` for Firebase Hosting); `expo export --platform web` writes per-route HTML (`index.html`, `history.html`, `plans.html`, `nutrition.html`, `settings.html`, `onboarding.html`, `modal.html`, `+not-found.html`, etc.) plus `_expo/static/...` to `dist/`.
- `firebase.json`: hosting `public: "dist"`, `cleanUrls: true`; HTML routes (`source: "**"`) get `Cache-Control: no-cache, max-age=0, must-revalidate` (required so a redeploy is visible immediately, otherwise browsers hold the HTML for the Firebase default 1h); hashed JS/CSS/images get `public, max-age=31536000, immutable`; `.firebaserc` default project `daywell-fasting`; `.firebase/` is gitignored; `firestore.rules` deployed via the `firestore` service config.
- `firebase` npm package (v13) installed for `firebase/app`, `firebase/auth`, and `firebase/firestore` (no native modules needed for Auth/Firestore JS SDK).
- `src/services/firebase.ts` holds the Firebase web app config (public client keys) for project `daywell-fasting`; web app was created via `firebase apps:create web` + `firebase apps:sdkconfig WEB`.
- `src/data/cloudRepository.ts`: `createCloudRepository(uid)` implements `AppRepository` backed by Firestore doc `users/{uid}/appData`; selected via `setAppRepository` in `AppContext` when a user is signed in. Sign-out keeps the cloud repo so data is not lost.
- `src/app/account.tsx`: sign-in / sign-up screen (email + password; display name on sign-up). `src/app/specialOccasion.tsx`: one-off fast with custom start/end times (HH:MM), logged via `logSpecialOccasion` (adds a completed `FastSession` to history, independent of the plan).
- `createManualFast(startedAt, endedAt)` in `src/domain/timer.ts` builds that one-off session. Verified live: `/`, `/history`, `/plans` return no-cache, the JS entry returns immutable.
- `app.config.ts`: wraps `app.json` and sets `experiments.baseUrl` from `EXPO_BASE_URL` only when that env var is set. GitHub Pages workflow sets `/Fasting_Paln`; Firebase/local leave it unset (root). Requires `as ExpoConfig` cast because `ConfigContext.config` types `name` as optional.
- `.github/workflows/deploy-pages.yml`: on push to `main` / manual dispatch, Node 24 + `npm ci`, `npx expo export --platform web` with `EXPO_BASE_URL=/Fasting_Paln`, copies `dist/+not-found.html` to `dist/404.html`, uploads `dist` and deploys via `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5` (checkout@v7, setup-node@v7).
- `android.softwareKeyboardLayoutMode: "resize"`, `android.predictiveBackGestureEnabled: false`.
- Android 16 / Galaxy S26 edge-to-edge is enforced by SDK 58; insets are mandatory.

## 3. Repo map (one line per folder; where the real logic lives)
- `src/domain/`: plan, timer, local date/shift helpers, streak (with joker-day bridge), nutrition, and types.
- `src/data/`: default app data and repository abstraction (native SQLite vs web localStorage).
- `src/app/`: Expo Router screens. `(tabs)/` holds Today, History, Plans, Nutrition, Settings; `_layout.tsx` is the root layout; `+html.tsx` is the web root document.
- `src/app/(tabs)/history.tsx`: water/weight check-ins, body measurement form, SVG progress chart, measurement list, fast-history edit/delete.
- `src/components/AppUI.tsx`: shared `Screen` (safe area + ScrollView + centered max-width content), cards, buttons, fields.
- `src/context/`: hydrated app provider and persisted actions (incl. `activateJokerDay`, `saveMeasurement`, `deleteMeasurement`).
- `src/services/`: notifications, clipboard/CSV backup, cross-platform `notify`/`confirmAction`, i18n dictionaries + `planDescriptionKey`.
- `src/theme/`: light and dark color tokens.
- `src/__tests__/`: Jest tests (`timer.test.ts`, `features.test.ts`).

## 4. Commands that work here (+ OS/sandbox quirks)
- `npm run typecheck` — passed.
- `npm run lint` — passed (0 warnings).
- `npm test -- --coverage=false` — passed, 15 tests / 2 suites.
- `npx expo export --platform web` — passed; static output writes 14 routes + HTML files to `dist/`.
- `firebase deploy --only hosting` (project `daywell-fasting`) — deployed to `https://daywell-fasting.web.app`; `/`, `/history`, `/plans`, `/nutrition`, `/settings`, `/onboarding` all returned HTTP 200; live browser check showed onboarding hydrated with no failed resources.
- `npx expo-doctor` — 20/20 checks passed.
- `npx expo config --type public` — shows package `com.daywell.fasting`, `softwareKeyboardLayoutMode: resize`.
- Dev server used for verification: `npx expo start --web --port 8082 --clear` (port 8081 is an unrelated app).
- Windows workspace; no Android device/emulator/SDK/adb present. `rea-agents` CLI and `aapt2`/`jadx`/`java` unavailable; only archive listing/hash of `C:\Users\osama\Desktop\bodyfast.apk` possible.

## 5. Data model, cloud resources, deploy pipeline (+ what is manual)
- Persisted `AppData` under `daywell.app.v1`: timer, activeFast, selectedPlanId, customFastHours, history, checkIns, weights, measurements, meals, settings, onboardingComplete, goal, schedule, jokerDateKey.
- `BodyMeasurement`: `id, at, weightKg?, waistCm?, bodyFatPercent?, bodyWaterPercent?, muscleKg?, boneKg?, note`.
- `AppRepository` is the seam for future cloud sync adapters.
- Android application id `com.daywell.fasting`; `eas.json` has development/preview/production profiles. No EAS build has been run.
- Web is deployed manually from this machine with `npx expo export --platform web` then `firebase deploy --only hosting`; there is no CI/CD workflow yet. Firebase CLI login is cached locally as `osama.sla@gmail.com`.
- No Firebase Functions, Firestore, Auth, or other cloud resources are used; the app stays local-first in browser `localStorage` / device SQLite.

## 6. Conventions (i18n, styling, errors, platform differences)
- UI languages: English, Hebrew, Arabic; Hebrew/Arabic set `direction: rtl` and `row-reverse` rows.
- Plan descriptions come from `planDescriptionKey(id)` in `src/services/i18n.ts`, not `FastingPlan.description`.
- All timestamps are epoch milliseconds; streaks use local calendar date keys (`localDateKey`, `shiftDateKey`), DST-safe.
- Timer state derives from persisted `startedAt` + duration, never from tick counts.
- Body-measurement inputs are metric (kg/cm/%) regardless of the weight-unit setting; the CSV column is always `weightKg` and converts lb entries.
- Use `notify` / `confirmAction` from `src/services/feedback.ts`, never `Alert.alert` directly (no-op on react-native-web).
- Backup payload prefix `DAYWELL_BACKUP_V1`; `parseBackup` validates arrays and backfills `measurements` for older files.
- Reminders schedule halfway/goal notifications after permission; start toggle is persisted only.

## 7. Verified gotchas (with evidence)
- Expo SDK 58 requires `+html.tsx` to render `useServerDocumentContext()` nodes (`headNodes`, `bodyNodes`, `htmlAttributes`, `bodyAttributes`); omitting `bodyNodes` produced unstyled SSR HTML with no JS bundle. After fixing, page loaded 11 stylesheets + external script and hydrated.
- Metro must be restarted with `--clear` after `+html.tsx` edits; mid-reload error seen: `Requiring unknown module "60"`.
- `Alert.alert` renders nothing on react-native-web; Export CSV on web gave no feedback until `src/services/feedback.ts` used `window.alert`/`window.confirm`.
- In browser verification, `tools.browse.emulate` is unavailable when the browse extension is offline; used a same-origin iframe sized to 411x891 and 360x740 in the OpenCode browser to verify responsive layout/RTL with zero horizontal overflow.
- Time-based refs in tests: `jest.mock('expo-clipboard', ...)` (ts-jest hoists it); `src/services/backup.ts` imports `expo-clipboard` at module top.
- React hook lint error: naming the context action `useJokerDay` made ESLint treat calls inside callbacks as hooks; renamed to `activateJokerDay`.
- Galaxy S26 target: 6.3" 1080x2340 (~19.5:9), ~411x891 dp at 420 dpi, Android 16 edge-to-edge with punch-hole. App layout verified at 411x891 and 360x740 dp.
- Bottom tab labels were clipped in half (Arabic screenshot from live site): React Navigation's default tab bar height is 49 dp; with the 28 dp icon + padding only ~10 dp remained for the 11 px label, whose `overflow: hidden` box was 10 px tall. Fix in `src/app/(tabs)/_layout.tsx`: `tabBarLabelStyle` includes `lineHeight: 16` and `tabBarStyle.height = 62 + insets.bottom` (bar renders 61 px on web with 0 inset; labels measure 16 px tall and sit fully inside tab bounds at 412x891 and 360x780). Verified locally and on live GitHub Pages (bundle `entry-b3eaac85...`, no failed resources).
- Firebase Hosting needs static files; `web.output: "server"` produced only `dist/client` assets + `dist/server/_expo/server/render.js` and no `index.html`, so the output was switched to `"static"`. `+html.tsx` (`useServerDocumentContext()`) works with static rendering; the exported HTML carries the CSS/JS bundle tags.
- First `firebase deploy` to the freshly created `daywell-fasting` project failed with HTTP 403 from `serviceusage.googleapis.com` (`Caller does not have required permission... Propagation of the new permission may take a few minutes`); after ~2 minutes the same command succeeded. The new project also did not appear in `firebase projects:list` until that propagation finished.
- `gh` CLI is not installed; git push over HTTPS works via Git Credential Manager (`credential.helper=manager`). Set `GIT_TERMINAL_PROMPT=0` to avoid interactive prompts.
- GitHub Pages initially used legacy "Deploy from a branch" (`main` / root), which served the README as a Jekyll site (`https://osamasla.github.io/Fasting_Paln/` returned 200 with README text). Fixed by adding the Pages Actions workflow and switching Pages `build_type` to `workflow`; a project site needs `experiments.baseUrl=/Fasting_Paln` (via `EXPO_BASE_URL` in `app.config.ts`) or its `_expo` assets 404 under the subpath.
- GitHub API with the stored GCM token (`git credential fill`; scopes include `repo, workflow`): `PUT /repos/OsamaSla/Fasting_Paln/pages` with `{"build_type":"workflow"}` switches Pages source; `GET /repos/.../pages` returns `source`, `build_type`, `status`. Do not print the token.

## 8. Known issues / cleanup candidates (do not "fix" accidentally)
- Native Health Connect, barcode/AI food scanning, home screen widgets, and real subscriptions are placeholders/seams only.
- Scaffold leftovers remain in root `components/`, `constants/`, and `assets/`; don't delete without checking imports.
- npm install reported moderate dependency advisories; no audit fix applied.
- Real-device checks still pending: notification permission/delivery, background/force-quit timer restore, native SQLite persistence, clipboard import/export, keyboard/IME behavior, and actual cutout/gesture-bar insets (browser iframes show 0 insets).
- Measurement weight input is metric kg only (no lb conversion in that form); CSV handles unit conversion.
- No git history beyond the generated scaffold commit and the Daywell build commits; GitHub Pages auto-deploys from `main` via Actions, Firebase redeploy is still manual. Consider adding GitHub Actions + Firebase service-account secret if automatic Firebase deploys are wanted.
- `.firebaserc`/`firebase.json` contain only the public project id; never commit service-account keys or Firebase CLI tokens.

## 9. Definition of done (checks before claiming success)
- Run `npm run typecheck`, `npm run lint`, `npm test -- --coverage=false`, `npx expo export --platform web`, `npx expo-doctor`.
- Check layouts in browser at 411x891 dp and 360x740 dp, including an RTL language.
- On a real Android device/build, verify status-bar/camera cutout and gesture-bar insets, keyboard behavior, notification permissions, background timer restore, and native storage.

## Current milestone
- Complete: timer domain, 9 plans (12:12, 14:10, 16:8, 18:6, 20:4, OMAD, 24h, 5:2, custom), Joker Day UI + streak bridge, platform persistence, provider, timer UI, reminders, water/weight check-ins, body measurements + SVG progress chart, fast history edit/delete, onboarding, settings, paywall placeholder, JSON backup + CSV export, meal/calorie logging, recipes, tri-language i18n, Samsung S26 / edge-to-edge safe-area + tab-bar tuning, Android build metadata, README, Firebase Auth account gating with per-user Firestore data, and a one-off "Special occasion" fast with custom start/end times.
- Last verified: typecheck/lint/tests passed (15 tests); static `expo export --platform web` passed (root and with `EXPO_BASE_URL=/Fasting_Paln`); expo-doctor 20/20; browser layout verified at 411x891 and 360x740 in English and Arabic; pushed to GitHub `main`; Firebase Hosting root build live at `https://daywell-fasting.web.app`; GitHub Pages Actions workflow (run 50656228610 on `b2a68b6`) succeeded and the live app at `https://osamasla.github.io/Fasting_Paln/` hydrates with no failed assets, all route URLs return 200, and onboarding → Today → History client navigation works under the `/Fasting_Paln/` base path. Tab label fix (`74a576a`) passed typecheck/lint, rendered full Arabic tab labels at 412x891 and 360x780 locally and on the live GitHub Pages site (Actions run on `74a576a` succeeded).
