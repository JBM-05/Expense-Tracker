# Figma vs app audit (5 Dec 2026)

This audit compares each Figma frame in file `UKXF17HszehfFG5R1KuHMs` (pages Screens, Foundations and Components) with two things:

- a screenshot of the running app: Android Pixel 7 emulator with the mock API, `main` at `bea0c5c`
- the code that renders the screen

Five reviewers each took one area. Their full reports are in this folder, one file per area:

| Area | Frames | Report |
|---|---|---|
| Auth and onboarding | A1–A8, splash | [a-auth-onboarding.md](a-auth-onboarding.md) |
| Dashboard and add expense | B1–B5, F7, F8 | [b-dashboard-add-expense.md](b-dashboard-add-expense.md) |
| Expenses | C1–C6 | [c-expenses.md](c-expenses.md) |
| Reports and profile | D1–D2, E1–E3 | [d-e-reports-profile.md](d-e-reports-profile.md) |
| States, dark mode, tokens | F1–F6, Foundations, Components | [f-states-dark-tokens.md](f-states-dark-tokens.md) |

I re-checked every high-severity finding below, and the main medium ones, in the code.

## Status (branch `fix/figma-audit`)

Every finding below was fixed on `fix/figma-audit`, except:

- **Intentional:** the items under "Intentional" and "Where the code is better than Figma".
- **Not changed, with reasons:**
  - **A7 Back button:** the account already exists at that step, so going back to sign-up would mean signing out.
  - **A3 Face ID button:** biometric unlock is an unbuilt feature, not a fidelity fix.
  - **A7 currency chevron:** only LYD exists.
  - **Bell destination and the dark segmented-control border:** Figma doesn't specify them.
  - **B4 12 pt section gap:** the other Add expense frames use 16.
  - **D2 whole-number week labels:** kept as in Figma.
- **iOS:** still unverified. There is no iOS simulator on Windows.

**Overall:** copy is almost exact across all 32 frames, and the light colour tokens, spacing, radii and type scale match Figma exactly. The differences are four broken or misleading behaviours, a few dark-mode token gaps, and a long tail of spacing and polish issues.

## Fix first (high)

| # | Screen | Problem | Where |
|---|---|---|---|
| 1 | Splash, app icon | Still the Expo template: blue `#208AEF` splash with the Expo logo. The icon files keep their template names (not opened, so their content is unchecked). | `app.json:7-19, 30-35`, `assets/images/*` |
| 2 | A8 Enable notifications | The screen says "Next, Android will ask for permission", but "Turn on notifications" only saves `budgetAlerts: true` on the profile. No system permission request runs. The text misleads users, and store review can treat that as deceptive. | `features/auth/screens/onboarding-notifications-screen.tsx:33-44` |
| 3 | C4 Expense detail | The receipt block is a 160 dp grey tile with two large outlined buttons, and has no "Receipt attached · file info" title. Figma uses the compact thumbnail card that `ReceiptTile` already renders on Add expense. | `features/expenses/screens/expense-detail-screen.tsx:142-157` |
| 4 | F5 dark, all category badges | The badge glyph is hard-coded white. Figma uses `text/on-brand`, which is `#042F2E` in dark. White on the dark Food colour `#2DD4BF` is 1.86:1. | `components/ui/card.tsx:35` |

## Next (medium)

**Dark-mode tokens** (`theme/tokens.ts:105-137`):
- `warning`: Figma `#FCD34D`, code `#FBBF24`.
- `danger`: Figma `#FCA5A5`, code `#F87171`.
- `success`: Figma `#86EFAC`, code `#4ADE80`.
- `category/other` in dark: Figma `#94A3B8`, code `#64748B`.
- `action/danger` and `border/focus` do not exist in the code tokens.
- Because `action/danger` is missing, the dark over-budget card uses a dark red fill with red text instead of the Figma `#B91C1C` fill with white text (`budget-card.tsx:31-33`).

**Behaviour gaps**
- **Delete account:** after the user confirms, nothing shows that the request is running, and the action can be triggered again (`profile-screen.tsx:52-53`).
- **Dashboard loading:** while the summary loads, the budget card area is empty, with no loading indicator for sighted or screen-reader users (`home-screen.tsx:72-89`).
- **Filter state:** an active filter is shown only by the filter icon's colour. This breaks the "no meaning by colour alone" rule in AGENTS.md (`expenses-screen.tsx:179-183`).
- **Text fields:** none of them shows a focus state, and there is no `border/focus` token (`text-field.tsx:34`).
- **A3 Face ID button:** hidden unless biometrics are on. When shown, it opens a "Not available" alert (`sign-in-screen.tsx:122-136`).

**Layout and fidelity**
- **Android tab bar:** iOS-style white bar with no Material 3 active-indicator pill and a teal label. Figma F7 has a `#F1F5F9` bar with a pill (`(tabs)/_layout.tsx:19-24`).
- **"See all":** a 52 dp ghost Button with 17/600 text. Figma has a 15 Medium text link in a 22 px row (`home-screen.tsx:96-99`).
- **Budget amounts not grouped:** A7 and E2 show "1200 LYD" while the selected chip shows "1,200 LYD" (`budget-sheet-screen.tsx:56`, `onboarding-budget-screen.tsx:36`).
- **Section labels:** `SectionLabel` adds `marginTop: 8` on top of the screen gap, so the space between cards is 56 instead of 48 (`rows.tsx:31`).
- **C2 filter sheet:**
  - Section labels are 17 semibold dark instead of 15 Medium grey.
  - Reset and Show have unequal widths.
  - Gaps are larger, so the sheet is about 50 dp too tall (`expense-filter-screen.tsx:82-116`).
- **C3/F4/C6 expenses chrome:**
  - In search, error and empty states the app keeps showing the "+" button, the filter button and the chips; Figma hides them.
  - C6 shows two "add" actions, and its empty state sits near the top instead of centred (`expenses-screen.tsx:168-211`).
- **C4 detail rows:**
  - Category and Date have no chevrons and cannot be tapped.
  - "RECEIPT" is an uppercase label; Figma has "Receipt" in 15 Medium.
- **A7 onboarding:** has no Back button (`headerBackVisible: false`).
- **A2:** the copy reads "the PocketWise Terms of Use"; Figma reads "the Terms of Use".
- **E2 on Android:** the sheet has no grabber (`sheetGrabberVisible` works only on iOS).

## Low (patterns, not every instance)

- **Row dividers:** hairline dividers between rows in every row group and list. Figma has none.
- **Icon button size:** 40 dp; Figma uses 44.
- **Border widths:** hairline borders on inputs and cards; Figma uses 1 px.
- **Input border colour:** `#64748B`; Figma uses `#E2E8F0`. This is deliberate for the 3:1 contrast rule. Update Figma rather than the code.
- **Empty state:** circle 88/40 with gaps of 16/8/20; Figma uses 80/36 and 96/44 with gaps of 12.
- **Sheets:** sheet header padding is 24 (Figma 20), sheet corner radius is about 24 (Figma 16), and list row vertical padding is 10 (Figma 12).
- **Snackbar:** sits about 7 dp above the tab bar with 16 dp margins; Figma uses 16 and 24.
- **Home error titles:** use a straight apostrophe ("Couldn't") and different wording from Figma's "Couldn’t …" (`home-screen.tsx:88,124`).
- **Bell button:** labelled "Notification settings" but opens Reports. Figma doesn't say where it goes.
- **Reports (D1/D2):**
  - Legend rows have chevrons.
  - Empty weeks show "0 LYD" stubs.
  - D2 rounds percentages differently from D1, so the two can disagree.
- **Unused type styles:** `largeTitle` and `title2`.

## Where the code is better than Figma (update Figma)

- **Dark budget-card progress fill:** `#042F2E` gives 4.8:1. Figma's white gives 1.86:1.
- **Input border:** `#64748B` meets the 3:1 contrast rule for components.
- **Tap targets:** taller legend rows and the 44 dp "Forgot password?" target.
- **F2 progress bar:** Figma still shows 62% on the over-budget frame.

## Intentional (already documented, not defects)

- Platform icons instead of Lucide.
- react-native-svg donut.
- "Coming soon" alerts for Edit profile, Change password and CSV export.
- E2 caption wording, and E3 without the expense count.
- Terms and Privacy as plain text.
- The keypad hint was dropped.
- F3 is not built (Sprint 4).
- Native Android Alert dialogs (teal, all-caps buttons).
- Android navigation bars, Roboto, and Material switches.

## Not covered

- **iOS:** not run at all, so the iOS tab bar, sheets with grabber, action sheets, "Back" labels and SF Symbols are unchecked.
- **Dark mode:** only checked for the dashboard and Add expense; there are no dark screenshots of banners, sheets, the snackbar or the over-budget card.
- **Large text and landscape:** not run.
- **Code-only states:** error, empty and loading states were read in code only.
- **Screenshots:** they were captured in a temporary folder and are not in the repo.
