# PROJECT NOTES — Daywell
Last verified: 2026-12-20, commit b6a8e0c (Settings account flow deployed and verified on Firebase Hosting and GitHub Pages)

## 1. What this is (product, users, live URLs, repo, external services)
- Local-first intermittent fasting tracker MVP, branded Daywell (Android-first).
- GitHub repo: `https://github.com/OsamaSla/Fasting_Paln` (public, branch `main`; git user configured as `OsamaSla <osama.sla@gmail.com>`).
- Live Firebase web app: `https://daywell-fasting.web.app` on Firebase Hosting (project `daywell-fasting`, created 2026-12-20, Spark plan, no Functions; root-hosted build).
- Firebase Auth provides email/password sign-up/sign-in; route gating is NOT enforced (see section 8). Corrected per-user Firestore document is `users/{uid}` (see `src/services/firebase.ts`, `src/context/AuthContext.ts`, `src/data/cloudRepository.ts`). Existing Firestore rules allow each user to read/write only that document. Header and app changes deployed to Firebase Hosting from commit `3f56b76` on 2026-12-20.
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
- `src/data/cloudRepository.ts`: `createCloudRepository(uid)` now uses Firestore doc `users/{uid}`. `AppContext` selects a cloud repository when signed in and a local repository when signed out; sign-out does not delete the cloud document.
- `src/app/account.tsx`: Firebase email/password sign-in and account creation screen (display name on sign-up). Settings routes signed-out users there and authenticated users see their email and sign-out. Successful auth returns to tabs; incomplete onboarding is still redirected by root navigation. `src/app/specialOccasion.tsx`: completed one-off fast for today using HH:MM (24-hour) start/end times, independent of the plan/active timer. Rejects future ends, same/reversed times and overnight intervals; preserves inputs on save failure; navigates to History only on successful persistence.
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
- `src/__tests__/`: domain/feature tests plus offline cloud-path and isolated special-occasion handler/provider regression tests. `jest.config.js` uses `jsx: 'react-jsx'` for TSX imports in tests; no new dependencies.

## 4. Commands that work here (+ OS/sandbox quirks)
- `npm run typecheck` — passed.
- `npm run lint` — passed (0 warnings).
- `npm test -- --coverage=false` — passed, 43 tests / 5 suites after special-occasion and local header fixes.
- `npx expo export --platform web` — passed for both root hosting (EXPO_BASE_URL unset) and Pages (EXPO_BASE_URL=/Fasting_Paln); current output contains 16 static routes. Firebase Hosting deploy must use the root export with EXPO_BASE_URL unset.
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
- Every release push must publish both hosts: push `main` to GitHub to trigger Pages, then run a root web export with EXPO_BASE_URL unset and `firebase deploy --only hosting`. Verify both deployments. Firebase CLI login is cached locally as `osama.sla@gmail.com`.
- Firebase Auth and Firestore are used for signed-in accounts; no Cloud Functions. Local persistence is the signed-out repository. See `README.md` for setup/deployment.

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
- Cloud repository previously passed `users/{uid}/appData` to `doc()`: confirmed offline with the installed Firebase SDK, error `invalid-argument: Invalid document reference. Document references must have an even number of segments ... has 3.` This throws before I/O; it is not a valid legacy document location. Fixed to `users/{uid}`, matching existing `/users/{userId}` owner rules. `src/__tests__/cloudRepository.test.ts` retains real SDK path validation while mocking getDoc/setDoc; no live cloud reads/writes. Rules change is comment-only; permissions are unchanged.
- Special-occasion save now persists before updating provider state, so failed saves do not create phantom History entries; matching deterministic session IDs are deduplicated. Other actions retain existing commit behavior (do not refactor during this fix).
- Reproduced `(tabs)` as an actual root `h1` on `http://localhost:8082/`, not just a Back label. Signed-out `RootLayoutNav` returned a separate Stack configuring only `account`; other routes remained automatically included with default headers. Removed the divergent options branch so both auth states use the existing full route configuration. Header vanished with hot reload; direct browser checks on `/`, `/history`, `/plans`, `/nutrition`, `/settings` found no `(tabs)` heading. No auth/data actions changed.

## 8. Known issues / cleanup candidates (do not "fix" accidentally)
- Native Health Connect, barcode/AI food scanning, home screen widgets, and real subscriptions are placeholders/seams only.
- Scaffold leftovers remain in root `components/`, `constants/`, and `assets/`; don't delete without checking imports.
- npm install reported moderate dependency advisories; no audit fix applied.
- Real-device checks still pending: notification permission/delivery, background/force-quit timer restore, native SQLite persistence, clipboard import/export, keyboard/IME behavior, and actual cutout/gesture-bar insets (browser iframes show 0 insets).
- Measurement weight input is metric kg only (no lb conversion in that form); CSV handles unit conversion.
- GitHub Pages auto-deploys from `main` via Actions; Firebase redeploy is still manual. Consider adding GitHub Actions + Firebase service-account secret if automatic Firebase deploys are wanted.
- `.firebaserc`/`firebase.json` contain only the public project id; never commit service-account keys or Firebase CLI tokens.
- Auth-gating documentation was inaccurate: listing only `Stack.Screen name="account"` did not exclude other routes. Browser accessed local Today while signed out. Actual route guards are separate follow-up work; header fix intentionally does not change route availability or authentication behavior. Do not claim sign-in is enforced.
- Settings previously rendered the translated `account` string as a non-interactive `Muted` label and always showed `signOut`; it never navigated to the existing `/account` Firebase sign-in/sign-up screen. Fixed to show a sign-in button only when signed out, and account email + sign-out only when authenticated. Successful sign-in/sign-up now replaces the route with tabs (root effect still routes incomplete onboarding to onboarding). Regression coverage is in `src/__tests__/settingsAccount.test.ts`.
- GitHub emailed a Google API key alert for `src/services/firebase.ts` at commit `96b59031`. Confirmed this file contains Firebase client configuration, not an Admin/service-account credential; key value was redacted during inspection and is not stored here. Official docs https://firebase.google.com/docs/projects/api-keys permit public Firebase client keys ONLY with appropriate Firebase-only API restrictions. Live restrictions, usage, and GitHub alert status NOT inspected. User directed to Google Cloud Credentials for project `daywell-fasting`: confirm required Firebase APIs, exclude unrelated/billable APIs (especially Generative Language/Gemini). Do not blindly revoke, dismiss, or claim harmlessness; `.env` does not hide a bundled client key. No cloud changes performed.

## 9. Definition of done (checks before claiming success)
- Run `npm run typecheck`, `npm run lint`, `npm test -- --coverage=false`, `npx expo export --platform web`, `npx expo-doctor`.
- Check layouts in browser at 411x891 dp and 360x740 dp, including an RTL language.
- On a real Android device/build, verify status-bar/camera cutout and gesture-bar insets, keyboard behavior, notification permissions, background timer restore, and native storage.

## Current milestone
- User asked to check full "Log special occasion" functionality, fix the `(tabs)` header, and authorized `push`. Code commits: `2a3db2f` (special occasion/cloud path/tests), `ef886ff` (shared header options/regression tests), `dd34b8b` (Settings account flow), `b1e7f45` (dual-host publishing note). Current Settings flow deployed to Firebase Hosting and GitHub Pages; both live Settings pages show Sign in for signed-out users, and Firebase `/account` loads the email/password form.
- Preserved earlier Today button fix in `src/app/(tabs)/index.tsx` (handler directly on visible Button). New handler test invokes the actual shared Button and confirms `/specialOccasion` navigation.
- Corrected `src/app/_layout.tsx` after user confirmed `(tabs)` still appeared locally: shared full screen options for both auth states. Browser reproduced actual `(tabs)` header before change and confirmed its removal across all five tabs afterward. Localized special-occasion/Back titles retained; native back-label rendering still unverified.
- Confirmed and corrected cloud-path blocker described in section 7; `firestore.rules` comment and `README.md` updated to match the actual allowed document path. No migration from the invalid path is needed because it cannot address a document.
- `src/domain/timer.ts`: extracted `parseManualFastTimes` (single local-day anchor, HH:MM, real clock time, ordered/not-future end); `createManualFast` also rejects future completion.
- `src/app/specialOccasion.tsx`: themed shared Fields and logo, accessible field labels, saving state/ref guard against rapid double taps, disabled inputs/button while pending, localized helper/save-error/saving text, retain inputs on error, retry allowed, `router.replace('/history')` after successful save. i18n additions in all three languages.
- `src/context/AppContext.tsx`: special logging persists first, then changes history; leaves selected plan and active timer unchanged; filters an existing matching manual-session ID to avoid duplicate History keys. No broader auth or persistence refactor.
- Added `src/__tests__/cloudRepository.test.ts` and `src/__tests__/specialOccasion.test.ts`; expanded `src/__tests__/timer.test.ts`. Handler/provider tests explicitly simulate hooks and mock auth/navigation/persistence: they prove handlers/state transitions, not actual browser/native layout or cloud interoperability.
- Re-run before push: `npm run typecheck`, `npm run lint`, `npm test -- --coverage=false` all exit 0 (43 tests / 5 suites); `npx expo-doctor` → 20/20; `git diff --check` → exit 0 (Windows LF/CRLF warnings only). Both root/subpath web exports passed. New `src/__tests__/rootLayout.test.ts` checks actual layout options with mocked auth in both states and English/Arabic/Hebrew titles.
- Current verification covers valid/invalid/future times, direct button binding, pending save/no early navigation, rapid duplicate taps, failure/retry with retained inputs, successful History destination, no phantom entries, unchanged timer/plan, deduplication, cloud doc construction/load/save failures.
- Browser local tab `tab_ddf2b5ae-4a5f-4bcf-8d46-010b4277d959` at `localhost:8082` was used for read-only layout checks/navigation, left at `/`. No production account/data mutations. Signed-in end-to-end cloud and Android-device checks remain unverified.
- User preference: every push/release must publish both GitHub Pages and Firebase Hosting. Persisted in this file and `AGENTS.md`. Native header, RTL browser follow-up, and signed-in persistence checks remain pending; use isolated test data, never production write probes.
- Header and special-occasion fixes passed local checks and Firebase Hosting deployment/browser verification. Settings sign-in entry now links to the existing Firebase account screen and sign-out only appears when authenticated. Latest checks: typecheck, lint, 45 tests / 6 suites, root web export, `git diff --check` pass. Current Settings flow was verified on both hosts; no account created and no sign-in attempted. No credential rotation, cloud restriction changes, or GitHub alert dismissal performed. README accurately documents signed-out local persistence and lack of route guards. API-key restriction review remains outstanding (section 8).
- Docs: prior Expo SDK 58 reference fetched at `https://docs.expo.dev/versions/v58.0.0/`; Context7 header docs used current Expo docs (58 not indexed). This turn Context7 Firebase 13 docs confirmed odd-segment doc rejection; React/Jest docs checked for pending-state/hook/mocking APIs. No dependency changes.
