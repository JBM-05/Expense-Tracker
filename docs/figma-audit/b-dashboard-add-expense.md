# Agent 2 – Design fidelity audit: Dashboard + Add expense (B1–B5, F7, F8)

Sources: Figma file UKXF17HszehfFG5R1KuHMs (get_design_context for 3:776 F7, 11:1822 F8, 10:858 B3, 3:553 B4, 10:926 B5; get_screenshot for 3:38 B1, 3:169 B2). App screenshots: Pixel 7 1080x2400 light (px / 2.625 = dp). Code at repo `C:\Freelance\mobile - Copy` (main, read-only).
Paths below are relative to `src/`.

## Findings

| # | Screen | Element | Figma | App (screenshot) | Code (file:line) | Severity | Intentional? |
|---|---|---|---|---|---|---|---|
| 1 | F7 (B1/B5) | Bottom navigation | F7: M3 navigation bar, bg/subtle #F1F5F9, 64x32 active-indicator pill (bg/brand-subtle) behind the Home icon, active label text/primary SemiBold | White bar with top border, no pill, active icon + label teal (iOS-style tab bar from B1/B5 used on Android) | app/(app)/(tabs)/_layout.tsx:19-24 (JS `Tabs`, `tabBarStyle` surface, active tint primary) | medium | No (Material icons are intentional; the bar style is not in the list) |
| 2 | B1/B5/F7 | Tab label weight | Active label SemiBold 600; inactive Medium 500 | All labels same weight | components/ui/tab-label.tsx:53 (fontWeight "500" for all) | low | No |
| 3 | B1/B5/F7 | "See all" link | Callout 15/20 Medium, text/brand, flush right, row height 22 (gap 16 above/below) | Larger Headline-size semibold text, inset ~9 dp from right edge; gap Add expense → "Recent expenses" ≈ 35 dp and header → list ≈ 32 dp (Figma 16/16) | features/dashboard/screens/home-screen.tsx:99,138 (ghost `Button` → minHeight 52, `headline` 17/600, paddingHorizontal 8); components/ui/button.tsx:238,255 | medium | No |
| 4 | B1/B5/F7 | Recent list dividers | No dividers between rows | Hairline dividers inset 68 dp between rows | home-screen.tsx:109,139 | low | No |
| 5 | B1/B5/F7 | Notifications (bell) button | 44x44 circle, 1 px border/default | ~40 dp circle (104 px), border barely visible | components/ui/icon-button.tsx:297 (diameter 40 when tinted), :325 (hairline border) | low | No (touch target is 48 via hitSlop, so a11y is OK) |
| 6 | B1/B5/F7 | Recent list card border | 1 px border/default | Hairline | components/ui/card.tsx:417 (`hairlineWidth`) | low | No |
| 7 | B1 | Bell action | (prototype not inspected) | Bell opens Reports tab | home-screen.tsx:62 (`router.push("/reports")`, label "Notification settings") | low | Probably: notification settings live in Reports' QuickSettings (features/settings/components/quick-settings.tsx:8). Unverified whether it scrolls to them. |
| 8 | B1 (code-only) | Initial loading state | n/a | not captured | home-screen.tsx:72-89, 102-129: while `summary`/`recent` load with no error, nothing renders (no skeleton/spinner/accessible "Loading" text) | medium | No (AGENTS.md requires accessible loading states) |
| 9 | B5 | Snackbar width / position | x=24, width 342 (24 margins); 16 pt above tab bar; height 56 | ~16 dp side margins (width ≈379 dp); ~7 dp above tab bar; height ≈59 dp | components/ui/snackbar.tsx:206 (`paddingHorizontal: spacing.lg`), :152 (`TAB_BAR_CLEARANCE = 56`) | low | No |
| 10 | F8 (B2–B4) | Top app bar title | "New expense" Inter Regular 20/26 | Native header title, visibly heavier (Medium) | app/(app)/_layout.tsx:17 (`headerTitleStyle` sets colour only) | low | Platform header – partly platform; weight not set |
| 11 | F8 (B2–B4) | Header "Save" | Android: Callout 15 Medium text button in 72x40 pill; iOS: Headline 17 SemiBold | Android shows Headline 17 SemiBold (iOS style) | features/expenses/screens/expense-form.tsx:171; features/expenses/components/header-text-button.tsx:65 | low | No |
| 12 | B2/B3/B4/F8 | Category label → chips gap | 16 (sibling gap) | ≈ 11 dp | features/expenses/components/category-picker.tsx:13 (gap spacing.sm = 8) | low | No |
| 13 | B2/B3/B4/F8 | Note & Date field border | border/default #E2E8F0, 1 px | Darker slate border (#64748B) | components/ui/text-field.tsx:34; date-field.tsx:77; theme/tokens.ts:64,90 (`borderInput` – comment says darker for WCAG 1.4.11 3:1) | low | Deliberate in code (a11y), not in the provided intentional list – confirm with designer |
| 14 | B2/B3/F8 | Date field trailing calendar icon | No icon | Calendar icon at right | features/expenses/components/date-field.tsx:84 | low | No (likely an affordance improvement – confirm) |
| 15 | B3 (app) | Text field focus state | Not specified in frames | Focused Note field (cursor visible) has no focus border change; Date field on iOS turns brand colour when open | text-field.tsx:34 (no focus style) vs date-field.tsx:77 | low | No |
| 16 | B2 (app) | Empty amount placeholder | Shows value 18.50 LYD (sample) | "0.00" in text/secondary bold 40 – reads like an entered value | features/expenses/components/amount-field.tsx:126-127 | low | Sample data differs by design; placeholder styling is a polish note |
| 17 | B3 | Receipt subtitle | "Campus Café · 1.2 MB" | "Photo · 1.2 MB" (hard-coded, incl. size) | features/expenses/components/receipt-tile.tsx:161 | low | Yes – receipt is a mock placeholder (camera lands Sprint 4) |
| 18 | B3 | Receipt info spacing / action targets | Info gap 4; actions row 20 tall; card 110 tall; Figma note "44 pt targets" | Gap title→meta tighter, larger gap above Retake/Remove; card ≈113 dp | receipt-tile.tsx:220 (gap 2), :222 (`minHeight: 44` – below 48 dp on Android) | low | No (use `minTouchTarget` for Android 48 dp) |
| 19 | B4 | Content gap | Content gap 12 throughout B4 | 16 dp between sections (banner→buttons 12 matches) | components/ui/screen.tsx:348 (gap spacing.lg); receipt-tile.tsx:182 | low | No |
| 20 | B2–B4 (code-only) | Amount validation error | No error frame in scope | not captured | amount-field.tsx:139 – error row has `accessibilityRole="alert"` but no `accessibilityLiveRegion` (TextField has it, text-field.tsx:45); on Android the message may not be announced except via the focused input's hint | low | No – unverified on device |
| 21 | F8/B2 | "Numeric keypad opens automatically" hint | Present | Absent | amount-field.tsx (not rendered) | – | Yes (intentional) |
| 22 | F8 | Close affordance | X icon | X icon (a11y label "Cancel") | expense-form.tsx:169 | – | Yes (platform) |
| 23 | B4 | Camera denied | Banner + Choose from photos + Open Settings | Same inline banner + buttons | receipt-tile.tsx:180-191 | – | Yes |
| 24 | all | Icons | Lucide | Material / SF Symbols | components/ui/icons.ts | – | Yes |

## What matches well
- Dashboard: greeting (callout/text-secondary) + month title (28/34 bold), budget card (brand fill, 24 padding, radius 16, caption/amount/progress/detail, 28% white track, ~178 dp tall exactly as Figma), copy "Left to spend in {Month}", detail format "744 of 1,200 LYD spent · 62% · N days left", primary "+ Add expense" button (52 dp), "Recent expenses" header copy, expense rows (40 dp category circles with correct category colours, 16/12 padding, min 64, "Category · Today, 1:20 PM" / "Yesterday" formats, U+2212 minus "−18.50 LYD", neutral amount colour), 4 recent items.
- Add expense: header copy "New expense"/"Save", X close on Android, amount card (radius 16, padding 20, ~113 dp which equals Figma minus the dropped hint), "Amount" label, "{n} LYD" display, category chips (40 dp, pill, 16 h-padding, Food preselected with check-circle icon + brand fill, Transport/Books/Fun/Bills/Other order), "Note (optional)" and "Date" labels, 52 dp fields, "Today, h:mm AM/PM" format, dashed receipt tile on brand-subtle with exact copy "Add receipt photo" / "Optional. Camera access is requested only when you tap here.", "Save expense" primary at bottom.
- B3 thumbnail (64x84 paper with 6 lines 44/44/26/44/44/26, 14 gap, 12 padding), "Receipt attached", Retake (brand) / Remove (danger).
- B4 banner copy, warning colours (#FEF3C7 / #B45309), alert-triangle icon, "Choose from photos" secondary (border/strong) and "Open Settings" ghost.
- B5 snackbar copy "Expense saved · −18.50 LYD", check-circle icon, dark (#0F172A) surface, "Undo" in brand-subtle, 5 s timeout (doubled with screen reader), announced.

## Could not verify
- Dark mode, large-text/Dynamic Type, TalkBack/VoiceOver announcements, iOS rendering (all screenshots are Android light).
- Exact status-bar-to-header offset (device inset unknown).
- B2 lower area (receipt tile and Save expense) is partly behind the keyboard in B2-add-expense.png; verified from B3/B4 screenshots and code instead.
- Whether the bell's destination (Reports) is the intended prototype link; prototype interactions were not inspected.
- Amount error / request-error banner / offline banner / over-budget states (code-only, no screenshots).
