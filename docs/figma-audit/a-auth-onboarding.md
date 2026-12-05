# Agent 1 – Design fidelity audit: Section A (auth + onboarding) and splash

Repo: `C:\Freelance\mobile - Copy` (main). Read-only audit.
Sources compared per screen: Figma `get_design_context` + render (frames 9:653, 9:696, 3:2, 9:759, 9:806, 9:835, 9:860, 9:919), Android Pixel 7 screenshots (1080×2400, ÷2.625 = dp), and code.
Figma has no splash frame (Screens page lists A1–F8 only), so the splash is judged against the brand tokens (bg/brand #0F766E, wallet mark).

Severity: high = wrong/missing content or broken state; medium = visible layout/style mismatch; low = polish.

## Findings

| # | Screen | Element | Figma | App (screenshot) | Code (file:line) | Severity | Intentional? |
|---|---|---|---|---|---|---|---|
| 1 | Splash | Background + mark | No frame; brand is teal #0F766E with wallet mark | Expo template splash: blue #208AEF with the Expo chevron logo | `app.json:30-35` (`backgroundColor: "#208AEF"`, `image: ./assets/images/splash-icon.png`); no `dark` variant | high | No |
| 2 | Splash / launcher | App icons | n/a (brand mark) | not captured | `app.json:7,11,14-19` still point at template assets (`icon.png`, `expo.icon`, adaptive bg `#E6F4FE`) – template filenames, contents not inspected | medium (unverified) | No |
| 3 | A8 Notifications | "Turn on notifications" behaviour vs copy | Footnote promises "Next, iOS will ask for permission…" | Footnote reads "Next, Android will ask for permission…" | `onboarding-notifications-screen.tsx:33-44,104-107` – `save(true)` only PATCHes profile; no OS permission request (comment lines 21-24: arrives "in Sprint 4"). Copy promises a prompt that never appears | high (behaviour) | No (known TODO) |
| 4 | A3 Log in | "or" + "Unlock with Face ID" secondary button | Always shown below Log in | Absent | `sign-in-screen.tsx:122-136` – only rendered when `settings.biometricUnlock` is true; default false (`settings-slice.ts:12`). When shown, press is a stub `Alert` "Not available in this preview yet" (line 132). Android label is "Unlock with fingerprint" (line 27) | medium | Partly (conditional by design; stub not) |
| 5 | A7 Budget | Back button in nav bar | "‹ Back" | No back control (empty header row) | `src/app/(app)/_layout.tsx:23` `headerBackVisible: false, gestureEnabled: false` | medium | Deliberate in code (not on your list) |
| 6 | A7 Budget | Amount formatting | "1,200 LYD" | "1200 LYD" (no grouping separator) | `onboarding-budget-screen.tsx:36,93` uses `amountToInputText` (`src/lib/money.ts:114-117` returns `String(whole)`); chips use `formatAmount` and do show "1,200 LYD", so the card and the selected chip disagree | medium | No |
| 7 | A2 Create account | Terms footnote copy | "By continuing you agree to the Terms of Use and Privacy Policy." | "…agree to the **PocketWise** Terms of Use and Privacy Policy." | `sign-up-screen.tsx:146` | medium (copy) | No (the plain-text/no-link part is intentional) |
| 8 | A2 / A3 / A4 / A5 | Text field border colour | border/default #E2E8F0, 1px | Visibly darker grey outline | `text-field.tsx:34-35` uses `borderInput` = slate500 #64748B (`tokens.ts:64,90`) | low | Deliberate in code (WCAG 1.4.11 comment) – not on your list |
| 9 | A7 Budget | Currency row chevron | Chevron-right at trailing edge | No chevron | `rows.tsx:65-78` (read-only ListRow omits chevron); `onboarding-budget-screen.tsx:101-104` no `onPress` | low | Deliberate in code (only LYD offered) |
| 10 | A7 Budget | Amount card vertical padding | py 20 (card ≈138 pt tall incl. border) | ≈129 dp tall | `amount-card.tsx:81` `paddingVertical: 16` | low | No |
| 11 | A3 / A4 Log in | Nav bar / top spacing | No nav bar; logo 48 pt below status bar | Back arrow header; logo ≈124 dp from top | `(auth)/_layout.tsx:25` (header shown on sign-in) + `sign-in-screen.tsx:58` `paddingTop: spacing.lg` | low | Reasonable (sign-in is pushed from Welcome) |
| 12 | A3 / A4 Log in | Gap field → "Forgot password?" → Log in | 16 / 16 | ≈30 dp each | `sign-in-screen.tsx:156` `minHeight: 44` on the link (touch target) | low | Effectively intentional (a11y) |
| 13 | A2 Create account | Gap password field → rules | 16 | 12 | `sign-up-screen.tsx:117` `gap: spacing.md` | low | No |
| 14 | A8 Notifications | Preview card border | 1px border/default | hairline (≈0.38 dp on Pixel 7) | `onboarding-notifications-screen.tsx:119` `StyleSheet.hairlineWidth` | low | No |
| 15 | A1 Welcome | Headline line break | "Know what you have left" / "– every day." | "Know what you have left –" / "every day." (dash dangles at line end) | `welcome-screen.tsx:21` (no NBSP before the dash) | low | No (font-width dependent) |
| 16 | A7 Budget | Quick-pick chip wrapping | 2 + 2 | 3 + 1 | `onboarding-budget-screen.tsx:83` (flex-wrap; Roboto metrics) | low | Platform font difference |
| 17 | Config | `faceIDPermission: false` | A3 calls for Face ID | n/a | `app.json:41` – when biometric unlock is wired, iOS needs `NSFaceIDUsageDescription`; currently disabled | low (future risk, unverified) | n/a |

### Platform / listed intentional deviations seen
- Material icons instead of Lucide (all screens) – intentional.
- Android back arrow with no "Back"/"Log in" label (A2, A3, A4, A5, A8); `headerBackTitle` is set for iOS in `(auth)/_layout.tsx:20,27` and `(app)/_layout.tsx:24` – platform.
- Sign-up Terms/Privacy plain text, not brand-coloured links – intentional (`sign-up-screen.tsx:144`).
- A8 footnote says "Android" instead of "iOS" (`onboarding-notifications-screen.tsx:19,105`) – correct platform adaptation.
- A7 "≈ 39 LYD a day" vs Figma "≈ 40": derived from days in the current month (`budget.ts:11-14`; December = 31 days); format matches – sample data.
- Roboto vs Inter/SF, Android status/nav bars, sample names/emails – platform/sample data.

## What matches well
Copy is exact on every screen except the A2 Terms line: headings, body, benefits, button labels, "Step n of 3", password-rule labels, the A4 error text ("Incorrect email or password. Try again or reset your password." from `lib/api/mock/handlers/auth.ts:25`), A6 body template, A8 notification preview and list. Element order matches in A1, A2, A4 (error under password with alert icon, 2px red #B91C1C border), A5, A6 and A8. Sizes check out: brand mark 80/64 dp with 24/16 radii, benefit halos 40 dp, A6 halo 96 dp/44 icon, A8 halo 72/34, preview app icon 36 r9, buttons and inputs 52 dp with 12 radius, chips 40 dp, step bars 4 dp with 6 gap. Colours map to tokens (teal700 brand, slate600 secondary text, teal50 halos, green700 met rules). Typography variants map 1:1 to the Figma styles (title 28/34 bold, title3 20/26, callout 15/20, footnote 13/18, label 12/16, amount 40/48). Live password checklist works (empty circles → green check-circles) and keeps icon + colour, not colour alone; chips show a check icon when selected.

States in code but not in the screenshots: form-level danger Banner on A2/A3/A5/A7/A8 (network/server errors), EMAIL_TAKEN error on the A2 email field, A7 "Enter an amount above 0." inline error with red card border, loading spinners on all primary buttons, A6 resend snackbar, A8 buttons disable each other while saving, "your email" fallback on A6.

Accessibility (code review): headings marked `accessibilityRole="header"`; fields have visible labels and `accessibilityLabel`; errors are `alert` with live region; checklist items read "met/not met"; step indicator is one element; chips use radio role in a radiogroup; links (Forgot password, Create an account, Skip) have ≥44 minHeight plus hitSlop; Button/TextField use `max(52, minTouchTarget)`. Chip hit area relies on hitSlop (40 dp visual + 4 dp slop each side on Android = 48).

## Not verified
- iOS rendering (no iOS screenshots): back labels "Back"/"Log in", "Unlock with Face ID", SF Symbols.
- A3 biometric button appearance (flag off in the captured run).
- Dark mode, large text, landscape.
- App-icon image contents (only filenames/config checked).
- A2/A5/A7 error states and banners visually (code only).
- Contrast numbers were not measured; token comments claim AA.
