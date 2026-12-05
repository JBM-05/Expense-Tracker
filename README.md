# PocketWise mobile

PocketWise is an expense tracker for university students, for iOS and Android. A student can log a purchase in under ten seconds, set a monthly budget, and always see how much they have left to spend.

- Architecture, decisions and sources: [docs/architecture.md](docs/architecture.md)
- Product proposal: [docs/proposal/](docs/proposal/)
- Figma vs app audit and what was fixed: [docs/figma-audit/](docs/figma-audit/README.md)

## Why PocketWise

Students often manage money on their own for the first time, on small and irregular budgets. Most of it goes on small unplanned purchases such as coffee, transport, printing and snacks. Banking and budgeting apps are built for salaried adults: logging a purchase takes too long, and showing overspending in red makes people give up.

PocketWise fixes that with:

- **Fast logging:** amount, category and an optional note, in under ten seconds.
- **"Left to spend" framing:** the Home screen shows what is left this month, not what was overspent.
- **Offline logging:** expenses are saved on the phone and sync when the connection returns.
- **Phone features:** an optional receipt photo, Face ID or fingerprint unlock, a gentle reminder at 80% of the budget, and a daily logging reminder.
- **Privacy:** no bank connection and no ads.

The app has four tabs (Home, Expenses, Reports, Profile) and an Add Expense screen. A Node.js + Express REST API stores the data in MongoDB, so it is backed up and stays in sync across devices.

## Current status

This repository holds the mobile app. All 32 Figma screens are built and run on a mock API until the Express API exists. A screen-by-screen audit against Figma found and fixed the remaining differences (see [docs/figma-audit/](docs/figma-audit/README.md)). Most native parts (offline sync, camera, biometrics, scheduled notifications) follow in later sprints (see [docs/architecture.md § 8](docs/architecture.md#8-planned-work-by-sprint)).

| Area | Status |
| --- | --- |
| Navigation: signed-out screens, onboarding, four tabs, modals and form sheets | Done |
| Sign-in, sign-up, forgot password, onboarding budget and notifications (Figma A1–A8) | Done on the mock API |
| Dashboard, Add and Edit Expense with Undo (B1–B5) | Done on the mock API |
| Expenses list, search, filter sheet, detail, swipe to delete with Undo (C1–C6) | Done on the mock API |
| Reports donut and category drill-down, profile, budget sheet, account deletion (D1–D2, E1–E3) | Done on the mock API |
| States: offline, 80% warning, over budget, network error (F1, F2, F4) | Done on the mock API |
| Dark mode and Android pass (F5–F8) | Checked on the Android emulator (API 36): light and dark, 200% text size, system back, every flow on the mock API. Not yet checked on iOS devices or with TalkBack/VoiceOver running |
| Figma fidelity audit fixes: dark-mode tokens, focus outlines, Material 3 navigation bar on Android, receipt card on expense detail, loading states | Done; lint, type check and tests pass. Not yet re-checked on the emulator or on iOS |
| Splash screen and app icons | Done: the PocketWise wallet mark from Figma on teal, with a dark splash. SVG sources are in `assets/brand/` |
| Notification permission (A8 and the alert switches) | Done: the system prompt appears only when the user turns notifications on |
| API client: timeouts, session refresh, response checks | Done |
| Local SQLite database (offline queue and cache tables) | Done |
| Money and month/time-zone helpers, with tests | Done |
| Offline sync, receipt camera, biometric lock, scheduled notifications (F3) | Sprint 4 (switches and screens are in place; the native parts are not) |
| Edit profile, change password, CSV export | No Figma screens yet; the rows show a "coming soon" message |
| App identifiers (iOS bundle ID, Android package name) | Not chosen yet; needed before the first store build |
| Express + MongoDB API | Planned (separate package from Sprint 2) |

Until the API exists, development builds can run against a **mock API** that answers the same REST contract from fake data (see [Configure](#2-configure)). Release builds never include it.

## Tech stack

- **Expo SDK 57** with React Native 0.86, React 19.2 and TypeScript (strict mode). The New Architecture and the React Compiler are on.
- **Expo Router** for file-based navigation, with typed routes.
- **Redux Toolkit + RTK Query** for app state and server data.
- **expo-sqlite** for the offline queue and cached data.
- **react-hook-form + zod** for forms and for checking data from the server.
- **expo-secure-store** for the sign-in refresh token (Keychain on iOS, Keystore on Android).
- **Backend (planned):** Node.js + Express + MongoDB.

## Packages

### App packages

| Package | What it is used for |
| --- | --- |
| `expo`, `react`, `react-native` | The app platform. |
| `expo-router` | File-based navigation: each file in `src/app` is a screen. |
| `react-native-screens`, `react-native-safe-area-context`, `react-native-gesture-handler` | Native screens, safe areas (notch, home indicator) and gestures for the navigator. |
| `react-native-reanimated`, `react-native-worklets` | Animations. |
| `@reduxjs/toolkit`, `react-redux` | The Redux store, and RTK Query for API calls and caching. |
| `async-mutex` | Makes sure only one session refresh runs when several requests get a 401 at once. |
| `zod` | Schemas for API data (`src/contracts`); server responses are checked against them. |
| `react-hook-form`, `@hookform/resolvers` | Forms, validated with the zod schemas. |
| `expo-secure-store` | Stores the refresh token in the Keychain or Keystore. |
| `expo-sqlite` | The local database (offline queue and cache) and a small key-value store. |
| `expo-network` | Tells the app when the device goes online or offline. |
| `expo-localization` | Reads the device's time zone and locale. |
| `temporal-polyfill` | Calculates month boundaries and days left in the user's time zone. |
| `expo-symbols` | SF Symbols on iOS and Material Symbols on Android. |
| `expo-crypto` | Generates the `clientId` (UUID) for each new expense, so offline replays can't create duplicates. |
| `expo-splash-screen`, `expo-status-bar`, `expo-system-ui` | Splash screen, status bar and system colours. |
| `expo-notifications` | Asks for notification permission and creates the Android notification channel. Local notifications only; scheduling comes in Sprint 4. |
| `@expo/ui` | Native switches and date/time pickers. |
| `@shopify/flash-list` | The grouped expenses list (recycled rows, sticky day headers). |
| `react-native-svg` | The Reports donut chart. |
| `expo-constants`, `expo-linking`, `expo-font`, `expo-image`, `expo-device`, `expo-web-browser`, `expo-glass-effect` | Included by the Expo template. |
| `@react-native-async-storage/async-storage`, `react-dom`, `react-native-web` | Included by the Expo template. Not used for tokens or other sensitive data. |

### Development packages

| Package | What it is used for |
| --- | --- |
| `typescript`, `@types/react` | Type checking. |
| `eslint`, `eslint-config-expo` | Linting. |
| `eslint-plugin-boundaries`, `eslint-import-resolver-typescript` | Enforce which folders may import which (see [Project structure](#project-structure)). |
| `jest`, `jest-expo`, `@types/jest` | Unit tests. |
| `@testing-library/react-native`, `test-renderer` | Component tests. |

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) (current LTS) and npm.
- For Android: [Android Studio](https://developer.android.com/studio) with an emulator (Android 16 / API 36 works).
- For iOS: a Mac with Xcode 26 and the iOS Simulator. iOS can't be run from Windows.

### 1. Install

```powershell
npm ci
```

### 2. Configure

The app reads the API address from `EXPO_PUBLIC_API_URL`. Values that start with `EXPO_PUBLIC_` are compiled into the app and anyone can read them, so never put secrets in them. For local development, create a `.env.local` file in the project root (git ignores it):

```
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

`10.0.2.2` is how the Android emulator reaches your computer's `localhost`. On the iOS Simulator use `http://localhost:3000`; on a physical phone use your computer's local network address.

Until the Express API exists, use the mock API instead. Put this in `.env.local` and restart `npm start`:

```
EXPO_PUBLIC_API_MOCK=1
```

The mock (`src/lib/api/mock`) answers every endpoint from in-memory fake data taken from the Figma screens, with about 300 ms of delay. It replaces only the network call, so session refresh, response checks and error handling run as they will with the real API. Data resets when the app reloads. The test account for the mock is written at the top of `src/lib/api/mock/seed.ts`; any other password shows the log-in error state. It is a fake account for the mock only.

In development builds, **Profile › Developer: scenarios & theme** switches the mock between the states drawn in Figma: budget data (normal, 80% used, over budget, empty), network (online, error, offline), what the receipt camera returns (photo, permission denied) and light or dark appearance. The screen and the mock are not part of release builds.

Optional: `EXPO_PUBLIC_PRIVACY_POLICY_URL` is the public privacy policy page that Profile opens. Until it is set, the row says the policy will be linked before release.

Without either API value the app still runs, but sign-in shows a connection error.

### 3. Run

Start the development server:

```powershell
npm start
```

Then, in the terminal:

- Press `a` to open the app on the Android emulator. Expo installs the matching Expo Go app on the emulator for you.
- Press `i` to open it on the iOS Simulator (macOS only).

You can also start straight on a platform with `npm run android` or `npm run ios`.

**Development build on the Android emulator:** this builds the app itself instead of using Expo Go. It is how the app was checked on Android. The first build takes about ten minutes.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"; npx expo run:android
```

`ANDROID_HOME` must point to the Android SDK, or the build stops with "SDK location not found". After changing the icon, splash or config plugins in `app.json`, regenerate the native project with `npx expo prebuild --platform android --clean` before building. `--clean` also deletes `android/local.properties`, so keep `ANDROID_HOME` set. The command creates the `android/` folder (git ignores it). It also adds a placeholder package name (`com.anonymous.pocketwise`) to `app.json` and changes the `android` and `ios` scripts in `package.json`. Don't commit those two changes until the real package name is chosen.

If the emulator shows **"Unable to load script"**, the app can't reach the development server. Forward the port, then reload the app:

```powershell
adb reverse tcp:8081 tcp:8081
```

**On a physical phone:** the Expo Go app in the App Store and Google Play only supports the newest Expo SDK, so it may not open this SDK 57 project. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/) instead. From Sprint 4, biometrics, notifications and the encrypted database need a development build on every device anyway.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the Expo development server. |
| `npm run android` | Starts the server and opens Android. |
| `npm run ios` | Starts the server and opens iOS (macOS only). |
| `npm run web` | Starts the web version (not a target for this app). |
| `npm run lint` | Runs ESLint, including the folder import rules. |
| `npm run typecheck` | Runs the TypeScript compiler without building. |
| `npm test` | Runs the Jest tests. |

## Project structure

```
src/
  app/            routes only (Expo Router): each file is a screen
    (auth)/       signed-out screens: welcome, sign in, sign up, forgot password, check email
    (app)/        signed-in screens
      onboarding/ first budget and notifications, after sign-up
      (tabs)/     Home, Expenses (list and details), Reports (summary and category), Profile
      expense/    Add Expense and Edit Expense (modals)
                  plus the filter and budget sheets, and the developer screen (development builds only)
  features/       one folder per feature: auth, dashboard, expenses, reports, settings
                  each has screens/, components/, api.ts (server calls) and model/ (state)
  components/ui/  shared accessible UI: Text, Button, Screen, TextField, Banner, Icon…
  store/          Redux store, typed hooks, listeners, app lifecycle (foreground, network)
  lib/            API client, token storage, SQLite database, money and date helpers
  theme/          colours, spacing and text sizes from Figma, for light and dark mode
  contracts/      zod schemas for API data, to be shared with the Express API
assets/
  images/         app icon, adaptive icon, splash and notification icon (generated)
  brand/          SVG sources for those images, made from the Figma wallet mark
docs/
  architecture.md decisions, rules and sources
  proposal/       the capstone proposal
  figma-audit/    the Figma vs app audit and the status of each finding
```

Imports may only go "down" this list: routes use features, features use shared components, the store and `lib`, and `lib` uses only `contracts`. A feature may use another feature's `api.ts` and `model/`, but never its screens or components. ESLint fails the build if a file breaks these rules. [docs/architecture.md § 2](docs/architecture.md#2-folder-structure-and-dependency-rules) explains each folder in detail.

## How the main parts work

- **Signing in:** the API returns a short-lived access token and a refresh token. The access token is kept only in memory; the refresh token goes in secure storage. When a request gets a 401, the app refreshes the session once and retries the request. The user is signed out only if the server rejects the refresh token. If the refresh fails because the phone is offline or the server has an error, the user stays signed in and the screen shows the connection error.
- **Navigation guard:** signed-out users can only reach the `(auth)` screens and signed-in users only the `(app)` screens. This only controls navigation; the API still checks every request.
- **Money:** amounts are stored as whole numbers in the currency's smallest unit (for example, dirhams for Libyan dinars), so there are no rounding errors.
- **Months:** a month starts and ends at midnight in the user's own time zone, not in UTC.
- **Offline:** writes made offline go into a queue in SQLite and are sent in order when the device is back online (the sync itself comes in Sprint 4).

## Quality checks

Run these before every commit:

```powershell
npm run lint
```

```powershell
npm run typecheck
```

```powershell
npm test
```

Before a release, also check on both platforms: VoiceOver and TalkBack, the largest text size, dark mode, refusing each permission, offline mode, and system back on Android. See [docs/architecture.md § 7](docs/architecture.md#7-quality).

## Security and privacy

- No secrets in the app, in `EXPO_PUBLIC_*` values, in logs or in AsyncStorage.
- Tokens are stored only in memory or in the Keychain/Keystore. After an iOS reinstall, old Keychain tokens are cleared.
- Android backup is turned off for app data.
- Permissions are requested only when a feature needs them, and the app keeps working if the user says no.
- **Notifications:** the system prompt appears only when the user taps "Turn on notifications" (onboarding) or turns on Budget alerts or Daily reminder. Notifications are local only; no push token is created and nothing is sent to a server. `expo-notifications` adds `POST_NOTIFICATIONS` (Android 13+) and `RECEIVE_BOOT_COMPLETED` (to keep scheduled reminders after a restart) to the Android manifest. On iOS its config plugin also adds the `aps-environment` push entitlement; check the provisioning profile, and list "no data collected" for notifications in App Store Connect and the Play Data safety form.

The full checklist, mapped to the OWASP mobile security standard (MASVS), is in [docs/architecture.md § 6](docs/architecture.md#6-security-and-privacy-owasp-masvs-v2-l1-equivalent).
