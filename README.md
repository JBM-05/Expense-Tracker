# PocketWise mobile

PocketWise is a student expense tracker for iOS and Android. It is built with [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/), Expo Router, Redux Toolkit + RTK Query, and an expo-sqlite offline outbox.

- Architecture, decisions and sources: [docs/architecture.md](docs/architecture.md)
- Product proposal: [docs/proposal/](docs/proposal/)

## Install

```powershell
npm ci
```

## Configure

The app reads the API base URL from `EXPO_PUBLIC_API_URL`. Values with the `EXPO_PUBLIC_` prefix are compiled into the app and are public, so never put secrets in them. For local development, create `.env.local`, which git ignores:

```
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

`10.0.2.2` is how the Android emulator reaches your computer's `localhost`.

## Run

```powershell
npm start
```

Then press `a` for Android or `i` for iOS (iOS needs macOS), or scan the QR code with Expo Go for SDK 57. Shortcuts: `npm run android`, `npm run ios`.

Until the API exists, the welcome screen in development builds has a **Preview app (dev only)** button that opens the signed-in screens. Release builds don't show it.

From Sprint 4, biometrics, notifications on device and SQLCipher need a [development build](https://docs.expo.dev/develop/development-builds/introduction/) instead of Expo Go.

## Project layout

```
src/app          routes only (Expo Router)
src/features     auth, dashboard, expenses, reports, settings: screens, api.ts, model/
src/components   shared accessible UI primitives
src/store        Redux store, typed hooks, listeners, app lifecycle
src/lib          API client, session/token storage, SQLite, money, date
src/theme        design tokens from Figma
src/contracts    zod schemas shared with the API
```

ESLint enforces the import rules between these folders. See [docs/architecture.md](docs/architecture.md#2-folder-structure-and-dependency-rules).

## Checks

```powershell
npm run lint
```

```powershell
npm run typecheck
```

```powershell
npm test
```
