# PocketWise mobile architecture

Decisions behind the Expo app, written in December 2026. The research behind them used the official Expo SDK 57 docs, the Redux Toolkit docs, OWASP MASVS v2, and the Apple and Google policy pages; the sources are at the end.

The stack is fixed by the capstone proposal (`docs/proposal/`): Expo SDK 57, Expo Router, Redux Toolkit + RTK Query, react-hook-form + zod, expo-secure-store, an expo-sqlite offline outbox, and a Node/Express + MongoDB API. This document says how to build that stack well.

## 1. Platform baseline

| Item | Decision |
| --- | --- |
| Expo SDK | **57** (`expo` 57.0.31, React Native 0.86, React 19.2). SDK 58 shipped on 2026-10-15; upgrading is a separate, deliberate step. 57.0.31 already contains the fixes for the Hermes memory regression (57.0.9) and slow dev startup (57.0.17). |
| Architecture | New Architecture only (the old one was removed in SDK 55). |
| React Compiler | On (`experiments.reactCompiler`). Still marked experimental by Expo. Opt a component out with `'use no memo'` if it misbehaves. |
| Minimum OS | iOS 16.4, Android 7 (SDK 57 defaults). |
| Store requirements | Google Play requires target API 36 since 2026-08-31; SDK 57 targets 36. Apple requires Xcode 26 / iOS 26 SDK since 2026-04-28; SDK 57 needs Xcode 26.4+. If you build with Xcode 27, turn on `ios.enableSceneSupport` (expo-build-properties). |
| Runtime for development | Expo Go for SDK 57 is fine for the current scaffold. From Sprint 4 (biometrics, SQLCipher if adopted, notifications on a real device) use a **development build** (`expo-dev-client` + EAS Build). The store version of Expo Go now runs only SDK 58. |
| Native folders | Continuous Native Generation: `ios/` and `android/` are generated and git-ignored. All native config goes through `app.json` and config plugins. |

## 2. Folder structure and dependency rules

`src/app` holds routes only, as Expo's structure guide recommends. Every other folder sits beside it, organised by feature.

```
src/
  app/                       routes only: each file renders one feature screen
    _layout.tsx              providers + Stack.Protected auth gate
    (auth)/                  welcome, sign-in, sign-up, forgot-password, check-email
    (app)/_layout.tsx        stack: onboarding/*, tabs, expense/new + expense/edit/[id] (modals), expense-filter + budget (form sheets)
    (app)/(tabs)/            index (Home), expenses/ (list + [id]), reports/ (summary + [category]), profile
  features/<name>/
    screens/                 screen bodies rendered by routes
    components/              UI used only by this feature
    hooks/
    api.ts                   RTK Query endpoints (api.injectEndpoints)
    model/                   slices, selectors, thunks, pure logic
  components/ui/             shared, token-based, accessible primitives
  store/                     composition root: store, typed hooks, listeners, app lifecycle, ui slice
  lib/                       infrastructure: api, auth/session, db, money, date, locale
  theme/                     design tokens (from Figma) + useTheme
  contracts/                 zod schemas + inferred types; moves to packages/contracts
```

The features are `auth`, `dashboard`, `expenses`, `reports` and `settings`. Budgets belong to `dashboard` and `settings` until they need their own folder.

Files use kebab-case. There are no barrel `index.ts` files, because barrels slow Fast Refresh and hide import cycles. Tests live in the top-level `test/` folder, at the same path as the file they test (`src/lib/money.ts` is tested by `test/lib/money.test.ts`), and import it through the `@/` alias. Jest only runs tests in `test/`. Each test case has a short comment above it that says what it checks.

**Dependency rules** (enforced by `eslint-plugin-boundaries` in `eslint.config.js`):

| From | May import |
| --- | --- |
| `app` | features, components, store, lib, theme |
| `features/X` | its own files; another feature's `api` and `model` only; components, store, lib, theme, contracts |
| `store` | features' `api` and `model`, lib, contracts |
| `components` | theme, other components |
| `lib` | lib, contracts |
| `theme` | nothing inside `src` |
| `contracts` | contracts only (plus `zod`) |

Screens render and handle input only. They never call `fetch` or SQLite directly; they use RTK Query hooks and slice actions.

## 3. Navigation

- **Auth gate:** `Stack.Protected guard={status === "signedIn"}` around `(app)`, and the opposite guard around `(auth)`. The guard only hides screens on the device. The API still checks authorization on every request.
- **Startup:** the splash screen stays up while `restoreSession` runs. It clears a refresh token left over from an earlier install, then reads the refresh token. If there is no token the user is signed out. Otherwise the app loads `/me`. If the device is offline the user stays signed in without a profile, so expenses can still be logged. Only a rejected refresh token signs the user out.
- **Tabs:** the JavaScript `Tabs` from expo-router, not NativeTabs. On SDK 57, NativeTabs is still `unstable-native-tabs`, its accessibility is not documented, and it can't take the Figma tab bar styling. The JavaScript tabs give tab roles and selected state to VoiceOver and TalkBack. Icons are SF Symbols on iOS and Material Symbols on Android, both through `expo-symbols`.
- **Add Expense** is a `presentation: "modal"` stack screen. That gives a page sheet with a native header on iOS and a full-screen modal on Android.
- **Notification deep links (Sprint 4):** put `data.url` in each local notification. In the root layout, call `router.push` from `addNotificationResponseReceivedListener`, and check `getLastNotificationResponseAsync` for a cold start. Test a cold start on both platforms.

## 4. Data layer

### Server state: RTK Query

- One API slice lives in `lib/api/base-api.ts`. Each feature adds endpoints in its `api.ts` with `injectEndpoints`. Tag types are `Me`, `Expense`, `Budget` and `Report`.
  - List tags carry the month (for example `{ type: "Expense", id: "LIST-2026-11" }`), so saving an expense refreshes only that month's list, dashboard and report.
- Each endpoint checks its response with `responseSchema`, using the zod schema from `contracts/`. `catchSchemaFailure` turns a mismatch into a normal error instead of a crash.
- `fetchBaseQuery` sets a 15-second `timeout`. In SDK 57 the global `fetch` is `expo/fetch`.
- **Re-authentication** uses the `async-mutex` pattern from the RTK docs:
  - When a request gets a 401, one refresh runs, every other waiting request waits for it, and then each request is retried once.
  - A 401 from `/auth/*` is a real answer (a wrong password), not an expired session.
  - If the refresh fails, the app clears the tokens and dispatches `sessionExpired`.
- **Focus and reconnect:** RTK Query's built-in listeners only work in browsers. `store/app-lifecycle.ts` calls `setupListeners` with a custom handler:
  - It maps `AppState` changes to `onFocus` and `onFocusLost`.
  - It maps `expo-network` changes to `onOnline` and `onOffline`.
  - It also dispatches `appForegrounded` and `connectivityChanged`, which the outbox listens for.
  - On iOS, expo-network sets `isInternetReachable` to the same value as `isConnected`. A failed request is therefore the only reliable sign that the device is offline.
- **Optimistic updates** use `onQueryStarted` with `updateQueryData` and `patchResult.undo()`. When mutations can overlap, invalidate the tags on error instead of undoing.
- **On sign-out,** a listener clears the tokens and calls `api.util.resetApiState()`, so the next user never sees cached data from the previous one.

### Client state: Redux slices

- `auth` holds `status` (`restoring`, `signedOut` or `signedIn`) and `user`. Tokens are never kept in Redux.
- `ui` holds the selected month, expense filters and the online flag.
- `useAppDispatch` and `useAppSelector` are typed with `.withTypes()`. Selectors are defined in each slice under `selectors`.
- Use `createSelector` for any derived object, because a selector that returns a new object each time causes extra re-renders.
- **DevTools:** add the Rozenite Redux DevTools plugin (`rozeniteDevToolsEnhancer()`), or `redux-devtools-expo-dev-plugin` as a fallback, when debugging needs it. Use `createApiActionSanitizer(api)` so RTK Query actions are readable, and keep `maxAge` low because large stores can crash Android.

### Offline writes: the SQLite outbox (Sprint 4)

RTK Query has no offline mutation queue, and mutation state is lost when the process dies. The outbox therefore owns every write made while offline.

- **Schema:** the `outbox` table in `lib/db/database.ts` (migration v1) has the columns `seq`, `client_id`, `op` (create, update or delete), `payload` (JSON), `updated_at`, `status`, `attempts`, `next_attempt_at` and `last_error`.
- **Migrations** run in `SQLiteProvider` `onInit`, keyed on `PRAGMA user_version`, with WAL turned on. Never edit a migration that has shipped; add a new one.
- **Writes:** one module writes the outbox row inside `withTransactionAsync`. That function is not isolated, so funnel every outbox write through that module. The same write also patches the cache with `updateQueryData`, so pending items appear in lists straight away.
- **Merging:** an edit to an expense whose create is still pending is merged into that create. Deleting an expense that was never sent removes both rows.
- **Replay:**
  - It runs from listener middleware at startup, on `appForegrounded` and on `connectivityChanged(true)`, and only one replay runs at a time.
  - Rows are sent strictly in `seq` order. Replay stops at the first error worth retrying (network errors, 408, 429 and 5xx) and backs off.
  - Any other 4xx marks the row as `failed`, and the app shows a short notice.
- **On the server:** a unique index on `{userId, clientId}` with an upsert makes replays idempotent. The update filter applies last-write-wins on `updatedAt`. A delete beats an edit and is a soft delete with `deletedAt`.
- **Offline reads:** don't use redux-persist; how well it works with RTK 2 is unclear. Instead:
  - Write the current month's list, budget and summary to the `snapshot` table.
  - At startup, put them back into the cache with `upsertQueryEntries`, then apply the pending outbox rows on top.
- **Undo:** while a row is still unsent, undo deletes it and calls `patch.undo()`. After it has been sent, undo queues a compensating change.

### Forms and contracts

- Forms use react-hook-form 7, `@hookform/resolvers` and zod 4, typed as `useForm<z.input<S>, unknown, z.output<S>>`. See `features/auth/screens/sign-in-screen.tsx`.
- Use `Controller` and `useWatch`, never `watch()`, because `watch()` is incompatible with React Compiler.
- `contracts/` is the single owner of request, response and error schemas and of the category list. It imports only `zod`. In Sprint 2 it moves unchanged to `packages/contracts`, so the Express API validates with the same schemas through `safeParse`.

### Money and time

- Amounts are integer minor units (`amountMinor`), using each currency's ISO 4217 exponent. LYD has 3 minor digits.
- `lib/money.ts` parses typed amounts itself, because Hermes on iOS lacks `Intl.NumberFormat.formatToParts` and `signDisplay`.
- **Open product question:** the Figma design shows LYD with 2 decimals, but ISO 4217 says 3. Decide before the API stores real data.
- Instants are stored in UTC. Months, "days left" and budget alerts are computed in the user's IANA time zone with `temporal-polyfill` in `lib/date.ts`. A month is the UTC range `[start, nextStart)`, computed the same way on the client and the server.
- Store only primary IANA IDs (for example `Africa/Tripoli`). Aliases do not compare equal.
- `lib/locale.ts` reads the device time zone (`expo-localization`) for use before the profile has loaded. If the time zone goes stale on Android after the device zone changes, add `@callstack/timezone-hermes-fix`.

## 5. UI and accessibility

- **Styling:** `StyleSheet` plus typed tokens in `theme/tokens.ts`, taken from Figma:
  - Primary is teal 700 (#0F766E) in light mode and teal 400 (#2DD4BF) in dark mode.
  - Surfaces are slate.
  - Amber is used only for the 80% warning, and red only for over-budget or destructive actions, always with an icon and text.
- `useTheme()` follows the system light or dark setting.
- NativeWind v5 (still a release candidate) and Unistyles 3 (needs an extra Babel plugin placed before the compiler) were left out to keep the build simple. `@expo/ui`, stable since SDK 56, is the choice for native controls such as pickers, switches and menus.
- **Shared components:**
  - `Text` keeps font scaling on and gives headings the header role.
  - `Button` has a minimum touch target of 44 pt on iOS and 48 dp on Android, plus `accessibilityRole` and disabled and busy states.
  - `TextField` has a visible label, and its error is shown as text and announced.
  - `Banner` and `EmptyState` show an icon and text, and every empty or error state offers a next action.
  - `Screen` scrolls, so every control stays reachable at the largest text size and in landscape.
  - `Icon` keeps a fixed size. On Android, expo-symbols draws the icon as a font glyph, which would otherwise grow with the system font size and be clipped, so `Icon` divides by the font scale.
  - Tab labels (`TabLabel`) scale up to 1.3× only. The tab bar has a fixed height and the label would otherwise cover the icon. iOS caps its own tab bar labels in the same way, and each tab keeps a plain accessibility label ("Home", "Expenses" and so on).
- **Lists (Sprint 3):** FlashList v2 for the grouped expense list. It takes one flat array of headers and rows, with `getItemType` and `stickyHeaderIndices`.
- **Charts (Sprint 3):** the only charts are one donut (D1) and four weekly bars (D2), so the donut is drawn with `react-native-svg` arcs and the bars are plain views. Victory Native was the first choice, but it requires Skia, whose prebuilt binaries add several hundred MB to installs for one chart. Revisit if richer charts arrive. Charts are decorative: a text legend (each row a button to the drill-down) or per-bar labels carry every value for screen readers.

## 6. Security and privacy (OWASP MASVS v2, L1-equivalent)

| Group | Controls |
| --- | --- |
| STORAGE | The refresh token lives only in `expo-secure-store` with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. The access token lives only in memory. No tokens or personal data go in Redux, AsyncStorage, kv-store or logs. `android.allowBackup: false`, and the SecureStore plugin's backup and data-extraction rules are on. On a fresh install a leftover iOS Keychain token is cleared (`clearStaleSessionAfterReinstall`). SQLite is not encrypted; record that decision, or adopt SQLCipher (`useSQLCipher`, dev build only, check with `PRAGMA cipher_version`). |
| CRYPTO | Only platform crypto (Keychain and Keystore). No home-made crypto. |
| AUTH | Short-lived JWT and a rotating refresh token that the server can revoke. Biometrics (Sprint 4) is only an app lock (`authenticateAsync`, `biometricsSecurityLevel: "strong"`); it never protects the token itself, because `requireAuthentication` keys are invalidated when the user enrolls a new biometric. In-app account deletion is required by Apple 5.1.1(v), and Google Play also requires a web deletion link in the Data safety form. |
| NETWORK | HTTPS only in production builds. Certificate pinning belongs to the L2 profile, so it is a stretch goal; if adopted, use `react-native-ssl-public-key-pinning` in a dev build. |
| PLATFORM | Permissions are requested only when the user starts a feature that needs them, with specific purpose strings and a useful fallback when the user says no. Each permission and plugin is added only in the sprint that uses it (camera, notifications, biometrics). Deep-link parameters are validated. Required-reason APIs are declared in `ios.privacyManifests`. |
| CODE | `EXPO_PUBLIC_*` values are compiled into the app and are public, so only the API URL goes there. Secrets stay on the server or in EAS environment variables marked secret. Every response is checked with zod. Dependencies are audited in CI. |
| RESILIENCE | Not in L1 scope. |
| PRIVACY | Collect only what the features need: no location, contacts or bank data. Sentry runs with `sendDefaultPii: false`, and `beforeSend` and `beforeBreadcrumb` scrub amounts, notes and emails. The Data safety form and App Privacy labels must match what the app actually collects. |

## 7. Quality

- **Checks:** `npm run lint` runs ESLint with Expo rules, React Compiler rules and the boundary rules. `npm run typecheck` runs strict TypeScript and generates typed routes on CI with `npx expo customize tsconfig.json`. `npm test` runs Jest with the `jest-expo` preset.
- **Unit tests:** React Native Testing Library v14, whose `render`, `fireEvent` and `act` are async; `react-test-renderer` is deprecated for React 19. Mock the API with MSW in Node-side Jest tests.
- **Targets:** about 90% coverage for pure logic (money, date, outbox), about 70% for hooks and screens, and the proposal's goal of at least 75% overall for business logic.
- **E2E:** Maestro flows on EAS Workflows (`type: maestro`, still alpha) for sign-in, add expense, offline then sync, and account deletion.
- **Observability:** `@sentry/react-native` for crashes and crash-free sessions (the target is at least 99.5%). EAS Observe is optional, for startup and route timing.
- **Manual checks on every release:** VoiceOver and TalkBack, the largest font size, dark mode, refusing each permission, offline mode, process death, and system back on Android. On iOS, test on a real device; this project's Windows machine can't run the iOS Simulator.

## 8. Planned work by sprint

| Sprint | Work |
| --- | --- |
| 2 | Monorepo with pnpm workspaces (no Turborepo yet): `apps/mobile` (this app), `apps/api`, `packages/contracts`. One React version across the repo (check with `pnpm why react`). No manual Metro `watchFolders`. |
| 3 | Real auth forms, Add Expense, the grouped list (FlashList v2), filter sheet, reports (SVG donut, weekly bars), budget sheet. |
| 4 | Outbox replay and the snapshot cache, receipt photo (`expo-image-picker`, `microphonePermission: false`, `getPendingResultAsync`), biometric lock, local notifications (create the Android channel before asking permission, use a DAILY trigger for the reminder), dev builds. |
| 5 | Sentry, Maestro on EAS Workflows, `eas.json` with development, preview and production environments, the accessibility pass. |
| 6 | Store metadata, privacy labels, Data safety form, account deletion web link, iOS privacy manifest entries. Decide whether to upgrade to SDK 58. |

## Sources (accessed 2026-12-03)

Expo
- SDK 57 changelog: https://expo.dev/changelog/sdk-57
- SDK 58 changelog: https://expo.dev/changelog/sdk-58
- SDK 56 changelog (expo/fetch is the global fetch; Expo UI stable): https://expo.dev/changelog/sdk-56
- SDK 55 changelog (New Architecture only): https://expo.dev/changelog/sdk-55
- SDK 57 reference: https://docs.expo.dev/versions/v57.0.0/
- Folder structure: https://expo.dev/blog/expo-app-folder-structure-best-practices
- Protected routes: https://docs.expo.dev/router/advanced/protected/
- Authentication: https://docs.expo.dev/router/advanced/authentication/
- Native tabs (v57): https://docs.expo.dev/versions/v57.0.0/sdk/router/native-tabs/
- Typed routes: https://docs.expo.dev/router/reference/typed-routes/
- Monorepos: https://docs.expo.dev/guides/monorepos/
- React Compiler: https://docs.expo.dev/guides/react-compiler/
- SQLite: https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/
- SecureStore: https://docs.expo.dev/versions/v57.0.0/sdk/securestore/
- LocalAuthentication: https://docs.expo.dev/versions/v57.0.0/sdk/local-authentication/
- Notifications: https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
- ImagePicker: https://docs.expo.dev/versions/v57.0.0/sdk/imagepicker/
- Network: https://docs.expo.dev/versions/v57.0.0/sdk/network/
- Localization: https://docs.expo.dev/versions/v57.0.0/sdk/localization/
- Environment variables: https://docs.expo.dev/guides/environment-variables/
- EAS environment variables: https://docs.expo.dev/eas/environment-variables/
- Apple privacy manifests: https://docs.expo.dev/guides/apple-privacy/
- Unit testing: https://docs.expo.dev/develop/unit-testing/
- Maestro on EAS Workflows: https://docs.expo.dev/eas/workflows/examples/e2e-tests/
- DevTools plugins: https://docs.expo.dev/debugging/devtools-plugins/
- EAS Observe: https://expo.dev/changelog/eas-observe-is-now-generally-available

Redux Toolkit and forms
- Customizing queries (re-auth mutex, retry): https://redux-toolkit.js.org/rtk-query/usage/customizing-queries
- setupListeners: https://redux-toolkit.js.org/rtk-query/api/setupListeners
- Manual cache updates: https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates
- Persistence and rehydration: https://redux-toolkit.js.org/rtk-query/usage/persistence-and-rehydration
- Code splitting: https://redux-toolkit.js.org/rtk-query/usage/code-splitting
- Listener middleware: https://redux-toolkit.js.org/api/createListenerMiddleware
- RTK v2.16.0 release: https://github.com/reduxjs/redux-toolkit/releases/tag/v2.16.0
- Rozenite Redux DevTools: https://www.rozenite.dev/docs/official-plugins/redux-devtools
- @hookform/resolvers: https://github.com/react-hook-form/resolvers
- React Compiler incompatible libraries: https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library

Platform and security
- Google Play target API: https://developer.android.com/google/play/requirements/target-sdk
- Apple upcoming requirements: https://developer.apple.com/news/upcoming-requirements/
- Apple account deletion: https://developer.apple.com/support/offering-account-deletion-in-your-app
- Google Play account deletion: https://support.google.com/googleplay/android-developer/answer/13327111
- Android core app quality: https://developer.android.com/docs/quality-guidelines/core-app-quality
- OWASP MASVS: https://mas.owasp.org/MASVS/
- MASWE-0047 (pinning): https://mas.owasp.org/MASWE/MASVS-NETWORK/MASWE-0047/
- React Native security: https://reactnative.dev/docs/security
- Hermes Intl support: https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md
- temporal-polyfill: https://github.com/fullcalendar/temporal-polyfill

Libraries and patterns
- Obytes starter structure: https://starter.obytes.com/getting-started/project-structure
- eslint-plugin-boundaries: https://www.npmjs.com/package/eslint-plugin-boundaries
- RNTL v14 migration: https://oss.callstack.com/react-native-testing-library/14.x/docs/start/migration-v14
- FlashList v2: https://shopify.github.io/flash-list/docs/v2-migration
- react-native-svg: https://github.com/software-mansion/react-native-svg
- Sentry for Expo: https://docs.sentry.io/platforms/react-native/guides/expo/
- Offline-first SQLite sync in Expo (write-up): https://dev.to/sathish_daggula/how-to-build-offline-first-sqlite-sync-in-expo-1lli
