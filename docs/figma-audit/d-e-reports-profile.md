# Agent 4: design fidelity audit, sections D (Reports) and E (Profile)

Sources: Figma file UKXF17HszehfFG5R1KuHMs (D1 3:385, D2 10:1224, E1 11:1386, E2 11:1537, E3 11:1600) via get_design_context and its renders; Android Pixel 7 screenshots (1080×2400, light, ÷2.625 = dp); code on `main` (read-only). Sample data differs by design; only formats and copy were compared.

Paths below are relative to `C:\Freelance\mobile - Copy\src\`.

## Findings table

| # | Screen | Element | Figma | App (screenshot) | Code (file:line) | Severity | Intentional? |
|---|---|---|---|---|---|---|---|
| 1 | E2 | Amount value format | "1,200 LYD" (grouped) | "1200 LYD" (no thousands separator), while the selected chip under it reads "1,200 LYD" | `features/settings/screens/budget-sheet-screen.tsx:56`, `:109` (`amountToInputText` gives an ungrouped string); `components/ui/amount-card.tsx:48` | medium | No |
| 2 | E2 | Sheet grabber | 36×5 grabber, `border/strong` | No grabber on Android | `app/(app)/_layout.tsx:46` (`sheetGrabberVisible` works on iOS only); `components/ui/card.tsx:17` says "native on iOS" | medium | Partly (iOS-only by design; Android shows nothing) |
| 3 | E2 | Sheet corner radius | 16 | About 24 dp | `app/(app)/_layout.tsx:48` (`sheetCornerRadius: 24`) | low | No |
| 4 | E2 | Sheet title inset | Title row pl 20 (content uses 24) | Title at 24 dp, aligned with content | `components/ui/card.tsx:22` (`paddingLeft: spacing.xl`) | low | No |
| 5 | E2 | Amount field border colour | `border/focus` #0D9488, 2 px | #0F766E (`primary`), 2 dp | `components/ui/amount-card.tsx:37`; no `border/focus` token in `theme/tokens.ts` | low | No |
| 6 | D1, E1 | Section label spacing (card to "SETTINGS"/"ACCOUNT" to card) | 16 / 16 gaps (card to card ≈ 48) | About 24 above the label (card to card ≈ 56 dp) | `components/ui/rows.tsx:31` (`marginTop: spacing.sm` added to the 16 Screen gap) | medium | No |
| 7 | D1, E1, E2 | Hairline dividers between rows | None in Settings/Account lists | Inset hairline dividers (inset 50) | `components/ui/rows.tsx:19`, `:133` | low | No (platform-list convention; not in design) |
| 8 | D2 | Dividers between expense rows | None | Inset hairline dividers (inset 68) | `features/reports/screens/category-report-screen.tsx:77`, `:111` | low | No |
| 9 | D1 | Legend row chevrons | None (dot, name, %) | Extra 14 dp chevron on every legend row | `features/reports/screens/reports-screen.tsx:88` | low | Partly (taller rows are listed as intentional; the chevron is not) |
| 10 | D1 | "Monthly budget" row type | Settings Row: min 56, no chevron | List Row: about 52 dp, with chevron | `features/settings/components/quick-settings.tsx:15` → `features/settings/components/budget-row.tsx` (ListRow) | low | No (matches E1's List Row, so it is consistent) |
| 11 | D1, E1, E2 | Switch row height | 56 (iOS 31 pt switch) | About 68 dp (Material switch about 48 dp + 10 dp vertical padding) | `components/ui/rows.tsx:115`, `:134` | low | Yes (platform switch) |
| 12 | D2 | Zero-value weeks | (Figma has none) | "0 LYD" with a 4 dp teal stub bar | `features/reports/components/weekly-bars.tsx:21` (`Math.max(4, …)`) | low | No (design decision needed) |
| 13 | D2 | Week vs total rounding | Whole weeks, total "310.00 LYD" | Week 1 "329 LYD" next to a total of "328.50 LYD" | `features/reports/model/report-display.ts:41` (`formatWholeAmount`) | low | No |
| 14 | D2 (code only) | Share % method | n/a | D1 uses largest-remainder %, D2 uses `Math.round`. The same category can show 42% in D1 and 43% in D2 (both 43% in this screenshot) | `features/reports/screens/category-report-screen.tsx:55` vs `features/reports/model/report-display.ts` `categoryShares` | low | No |
| 15 | D2 | Nav bar | iOS: "‹ Reports" back, centred 17 semibold "Food" | Android Material header: arrow and left-aligned "Food" | `app/(app)/(tabs)/reports/_layout.tsx:23` (`headerBackTitle: "Reports"` covers iOS) | — | Yes (platform) |
| 16 | E1 | Privacy policy icon | Lock (same icon as Change password) | Shield | `features/settings/screens/profile-screen.tsx:98` | low | Yes (platform icon set; the shield also removes the duplicate lock) |
| 17 | E1, D1 | Biometric row | "Face ID unlock", switch on | "Fingerprint unlock", switch off (state) | `features/settings/model/labels.ts` (`BIOMETRIC_UNLOCK_LABEL`) | — | Yes (platform) |
| 18 | E1 | Developer row | Not in design | "Developer: scenarios & theme" group before Log out | `features/settings/screens/profile-screen.tsx:101-105` (`__DEV__`) | — | Yes |
| 19 | E3 | Dialog | Custom stacked dialog: red "Delete account", teal "Cancel", count in body | Native Material alert: "CANCEL" / "DELETE ACCOUNT", both teal and all caps; body "All your expenses…" | `features/settings/screens/profile-screen.tsx:43-63` | low | Yes (known: native Alert on Android, count dropped). Side effect: on Android the destructive action is not shown in red, as Figma's Alert Dialog spec asks |
| 20 | E3 (code only) | Delete in-flight state | n/a | After "Delete account" the alert closes and nothing shows progress until the request ends. Delete account can be tapped again | `features/settings/screens/profile-screen.tsx:52-53` | medium | No |
| 21 | E1 (code only) | No user | n/a | Account card disappears silently when `user` is null (no placeholder or loading state) | `features/settings/screens/profile-screen.tsx:71` | low | No |
| 22 | E2 | Caption | "≈ 40 LYD a day · starts 1 December" | "≈ 39 LYD a day in December" | `features/settings/screens/budget-sheet-screen.tsx` caption | — | Yes |
| 23 | E1 | Edit profile / Change password / CSV | Navigates | "Coming soon" alerts | `features/settings/screens/profile-screen.tsx:89,90,97` | — | Yes |

## Per-screen notes

### D1 Reports & settings
Matches: title "Reports" 28/700. Card padding 20, gap 16, radius 16, hairline border. Header "{Month} spending" plus brand-coloured whole amount ("763 LYD" format matches "744 LYD"). Donut is 124 dp with a ring of about 22 dp, white gaps between slices and a 12-o'clock start. Legend: 10 dp dots, name in Caption 13, % in Label/Small 12 `textMuted`. Category colours match the Figma variables (food #0D9488, books #F97316, transport #6366F1, fun #DB2777, bills #0284C7). Caption "Food is your biggest category this month (43%)." matches the template. "SETTINGS" label, Budget alerts (80%), Daily reminder with "8:00 PM", and the biometric row are in Figma order. There is no month selector in either Figma or the app.
Accessibility: the donut is hidden from screen readers, and each legend row is a button whose label gives name, %, amount and a hint. The card header is a header whose label includes the full amount. Legend rows are 48 dp.
States (code only): loading spinner, error EmptyState with "Try again", empty EmptyState, pull to refresh. None of these is in Figma, so they are not compared.

### D2 Food drill-down
Matches: summary card padding 20, gap 16, 56 dp category badge, total in Title 28/700 with 2 decimals, caption "{n}% of {Month} spending · {count} expenses" (pluralised). Weekly bars: 40 dp wide, max 96 dp, radius 6, gap 6, label 12/500 above, "Week n" 13 below, card padding 16/20, gap 12. Expense rows: 40 dp badge, Body/Strong title, Caption meta, "−18.50 LYD" with U+2212 minus. Each week column is announced as "Week 1, 329 LYD".
Differences: see #8, #12, #13, #14 and #15. The app lists every expense in the category (15 here); Figma shows 3 rows. It is not clear whether Figma meant a truncated list (unverified).

### E1 Profile
Matches: avatar 56 dp in `primary` with white initials 17/600; name 17/600 and email 13 `textMuted`; card padding 16, gap 14. ACCOUNT and BUDGET & DATA labels. Row copy is exact ("Edit profile", "Change password", "Monthly budget" with "1,200 LYD", "Export expenses (CSV)", "Privacy policy", "Log out", "Delete account" in danger red #B91C1C with a red icon). List Row is min 52 dp, pl 16, pr 12, 22 dp icon and 20 dp chevron. The danger zone is a separate group.

### E2 Edit budget
Matches: title "Monthly budget" 20/600 with a close X (48 dp target), amount card on `bg/app` with a 2 dp border, radius 16, Display/Amount 40/700. Quick picks are 800 / 1,000 / 1,200 / 1,500 LYD chips: 40 dp, Callout 15/500, check-circle on the selected chip, radio semantics. "Alert me at 80%" toggle sits flush with the content edge. "Save budget" primary button is 52 dp, radius 12. Content gap 14.
Differences: #1 to #5. The scrim colour comes from the native formSheet, so it could not be checked against Figma rgba(2,6,23,0.45) (unverified).

### E3 Delete account
Title "Delete your account?" matches. The body drops the expense count and the Android native alert is used; both are intentional. See #19 and #20.

## Could not verify
- iOS rendering (no iOS screenshots): native grabber, iOS Alert button order and colours (Cancel and destructive side by side, not stacked as in Figma), centred nav title, iOS switch row height.
- Dark mode, large text (stacked legend and expense rows), and error, empty and loading states: code paths read only, not seen in the app.
- Exact scrim colour and opacity of the native sheet and dialog.
- Whether Figma D2 meant to show only recent expenses rather than the full list.
