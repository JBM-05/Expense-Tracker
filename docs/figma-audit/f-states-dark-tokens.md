# Agent 5: system states (F1–F6), dark mode, tokens and shared components

Scope: Figma frames F1 3:662, F2 11:1634, F3 11:1721, F4 11:1740, F5 3:533, F6 11:1794, Foundations page 0:1 (frame 6:2), Components page 1:3.
Sources: `get_design_context`, `get_variable_defs` (6:2), `get_metadata` (0:1, 1:3), Figma SVG assets (stroke colours checked), the Android screenshots (pixel colours sampled with PIL; density 2.625, so 1 dp = 2.625 px), and the code (read-only).
Contrast values are WCAG 2.x ratios computed from the hex values.

## 1. Summary table

| # | Area / Screen | Element | Figma | App (screenshot) | Code (file:line) | Severity | Intentional? |
|---|---|---|---|---|---|---|---|
| 1 | Dark tokens | `text/warning` dark | `#FCD34D` (amber/300) | not captured in dark | `src/theme/tokens.ts:112` `warning: amber400` = `#FBBF24` | medium | No |
| 2 | Dark tokens | `text/danger` dark | `#FCA5A5` (red/300) | not captured in dark | `tokens.ts:114` `danger: red400` = `#F87171` | medium | No |
| 3 | Dark tokens | `text/success` dark | `#86EFAC` (green/300) | not captured | `tokens.ts:116` `success: green400` = `#4ADE80` | medium | No |
| 4 | Dark tokens | `category/other` dark | `#94A3B8` | not captured | `tokens.ts:133-136` `darkCategoryColors` overrides only food; other stays `#64748B` | medium | No |
| 5 | Tokens | `action/danger` (destructive fill, `#B91C1C` in both modes) | present | — | missing from `ColorTokens` (`tokens.ts:41-76`); code uses `danger` instead | medium | No |
| 6 | Dark F2 (over budget card) | card colours in dark mode | `action/danger #B91C1C` + white text (6.5:1) | no dark F2 screenshot | `budget-card.tsx:31-33` uses `dangerSurface #450A0A` + `#F87171` text (5.8:1). The comment "White on dark-mode red fails contrast" is only true because #5 is missing | medium | No (unverified on device) |
| 7 | Tokens | `border/focus` (`#0D9488` / `#5EEAD4`) | present | text fields show no focus ring | not in `tokens.ts`; `text-field.tsx:34-35` has no focus state (only `search-field.tsx:28` changes border on focus, using `primary`) | medium | No |
| 8 | F5 dark dashboard | Category icon glyph colour | `text/on-brand`: white (light), `#042F2E` (dark) on every category circle (SVG strokes checked) | white glyphs in dark; white on food `#2DD4BF` = **1.86:1** | `src/components/ui/card.tsx:35` hard-codes `#FFFFFF` | high (failing contrast for non-text graphic; the label still names the category) | No |
| 9 | F5 dark dashboard | Budget-card progress bar | white fill on `rgba(255,255,255,.28)` (white on `#2DD4BF` = 1.86:1) | dark `#042F2E` fill on `#21A697` track (4.8:1) | `budget-card.tsx:50-52` (fill = foreground) | low | Code deviates on purpose and is more accessible. Recommend updating Figma |
| 10 | F5 / tab bar | Active tab colour + weight | `text/brand` (`#5EEAD4` dark) and Semi Bold label | `#2DD4BF` and Medium label | `src/app/(app)/(tabs)/_layout.tsx:21` (`colors.primary`); `src/components/ui/tab-label.tsx:10` (fontWeight 500 for all tabs) | low | Partly a platform difference (Android nav bar) |
| 11 | F4 network error | Screen chrome | Only the "Expenses" title and the error state | Search field, filter button, month/category chips and a round "+" button are still shown above the error | `src/features/expenses/screens/expenses-screen.tsx:177` (header is always rendered), `:108-118` | medium | No (keeping "+" lets the user add offline, which is arguably useful; confirm with the designer) |
| 12 | F4 network error | Error-state geometry | halo 80, icon 36, gap 12 between all items, top padding 120 | halo 88 dp, icon 40 dp, halo→title 16, title→text 8, text→button 20 | `src/components/ui/empty-state.tsx:71,73,74,83,92` | low | No |
| 13 | F1/F2/F5 | "See all" link | Callout 15/20 Medium, plain text; section header 22 high | looks Headline 17 Semi Bold; the section header is about 52 dp high (extra space above the list) | `src/features/dashboard/screens/home-screen.tsx:96` (ghost `Button` = headline + min-height 52) | medium | No |
| 14 | F1/F2/F5 | Divider between recent rows | none | inset hairline dividers | `home-screen.tsx:108`, `:139` | low | No |
| 15 | F1/F2/F5 | Bell button | 44 × 44 circle | 40 dp circle (touch target still 48 with hitSlop) | `src/components/ui/icon-button.tsx:118` | low | No |
| 16 | F2 over budget | Progress bar | 62% fill (Figma instance left unchanged) | full bar (ratio capped at 1) | `src/components/ui/progress.tsx:19` | low | App is correct; Figma frame is stale |
| 17 | F6 dark add expense | Amount-card helper caption | "Numeric keypad opens automatically" | not shown (the keypad does open) | `src/features/expenses/components/amount-field.tsx:41-61` | low | Probably intentional: it reads like a designer's note (unverified) |
| 18 | F6 dark add expense | Input border | `border/default #334155` (1.95:1 against bg) | `#64748B` | `tokens.ts:64-65,111` `borderInput` | — | Yes (documented in code, meets WCAG 1.4.11) |
| 19 | F6 dark add expense | Nav bar | iOS: "Cancel" text / centred title / "Save" | Android: X icon, left-aligned title, Save | — | — | Yes (platform) |
| 20 | Home (copy) | Error copy | curly apostrophe "Couldn’t …" (F4) | — | `home-screen.tsx:88` "Couldn't load your budget" and `:124` "Couldn't load expenses" use straight `'` and differ from F4 wording | low | No |
| 21 | Dark segmented control | Selected segment | `bg/card` on `bg/subtle` | not captured | `src/components/ui/segmented-control.tsx:33` uses `border #334155` in dark (1.41:1 against track) | low | Seems deliberate for visibility (no dark Figma frame to compare) |
| 22 | Component: Sheet Header | Title left padding / grabber | pl 20; grabber 36×5 `border/strong` | — | `card.tsx:22` paddingLeft 24; grabber left to the native one (documented) | low | Grabber yes (documented); padding no |
| 23 | Component: List Row | Vertical padding | py 12, min 52 | — | `src/components/ui/rows.tsx:134` paddingVertical 10 (min-height 52 kept) | low | No |
| 24 | Component: Text Field | Border width | 1 | about 0.76 dp (2 px) | `text-field.tsx:35` `hairlineWidth * 2` | low | No |
| 25 | Type scale | Extra styles | 9 styles | — | `tokens.ts:149` `largeTitle`, `:152` `title2` (unused anywhere), `:163` `subhead` (used in sign-in and EmptyState) | low | No |
| 26 | Palette | Primitives | amber/300, red/300, green/300, teal/600 present; no */400 except teal | — | `tokens.ts:29-38` adds amber400, red400, green400 and omits the */300 and teal600 | low (root cause of 1–3) | No |
| 27 | F3 Budget alert notification | — | frame exists | not built | README: "notifications (F3) – Sprint 4" | — | Yes (Sprint 4) |
| 28 | Icons | Icon set | Lucide | SF Symbols / Material | `src/components/ui/icons.ts` | — | Yes |

## 2. Per-state detail

### F1 Offline + 80% alert (3:662) – matches
- Order matches: header → offline banner → budget card → 80% warning → Add expense → Recent (`home-screen.tsx:65-91`).
- Copy matches exactly: "You’re offline" / "Expenses you add are saved on this phone and sync when you’re back online."; "80% of budget used" / "You have 240 LYD left for the next N days (about X LYD a day)."
- Colours sampled: offline surface `#F1F5F9` ✓, warning surface `#FEF3C7` ✓, card `#0F766E` ✓, progress track `#529C96` = 28% white on teal ✓. The banner title and icon colours follow `TONES` (`banner.tsx:13-18`), which match the Figma Banner set (all 4 types: warning/danger/offline/success, title Body/Strong, message Caption in text/primary, icon 20, padding 16/12, radius 12, gap 12).
- Day count "27 days left" on 5 Dec includes today. This is a data value, not a format problem.
- Issues: #13, #14, #15.

### F2 Over budget (11:1634) – matches in light mode
- Danger banner above the card ✓, copy ✓ ("You’re 35 LYD over budget" / "Try to keep the last N days to essentials, or raise your budget in Profile."), card `#B91C1C` ✓, "Over budget in December" / "35.00 LYD over" ✓, detail "1,235 of 1,200 LYD spent · 103% · N days left" ✓.
- Issue #16 (the Figma bar is stale). Dark variant: #6.

### F3 Budget alert notification (11:1721)
Not built. README.md line 38 confirms Sprint 4. Intentional.

### F4 Network error (11:1740)
- Copy matches exactly (title, message and "Try again"). Halo `#F1F5F9` neutral ✓, Title/Medium + Body/secondary ✓, primary button that fits its label ✓.
- Issues #11 (extra chrome) and #12 (spacing and size).

### F5 Dark dashboard (3:533)
Sampled colours vs Figma dark tokens:

| Element | Figma | App | |
|---|---|---|---|
| bg/app | #020617 | #020617 | ✓ |
| bg/card (list, bell, tab bar) | #0F172A | #0F172A | ✓ |
| bg/brand (card, button) | #2DD4BF | #2DD4BF | ✓ |
| text/on-brand on card | #042F2E | #042F2E | ✓ 7.77:1 |
| border/default (dividers) | #334155 | #334155 | ✓ |
| text/brand "See all" | #5EEAD4 | #5EEAD4 | ✓ 13.6:1 |
| text/secondary tabs | #94A3B8 | #94A3B8 | ✓ |
| active tab | #5EEAD4 | #2DD4BF | #10 |
| category glyph | #042F2E | #FFFFFF | #8 |
| progress fill | white | #042F2E | #9 |

### F6 Dark add expense (11:1794)
Amount card `#0F172A` with border `#334155` ✓; selected chip `#2DD4BF` with check icon and `#042F2E` label ✓; unselected chips `#0F172A` with `#334155` border ✓; labels `#94A3B8` ✓; field bg `#0F172A` ✓ (border see #18); receipt tile `#042F2E`, dashed `border/strong`, `#5EEAD4` title ✓; Save `#5EEAD4` ✓. Placeholder "0.00" uses textMuted while "LYD" uses text. Figma shows a filled value, so this cannot be compared. Issues #17, #19.

## 3. Tokens: Figma vs `src/theme/tokens.ts`

Light semantic tokens: all 24 match (bg/app, bg/card, bg/subtle, bg/brand, bg/brand-subtle, bg/warning, bg/danger, text/*, border/default, border/strong, the 6 category colours). Missing: border/focus and action/danger.

Dark semantic tokens:

| Figma token | Figma dark | Code key | Code dark | Match |
|---|---|---|---|---|
| bg/app | #020617 | background | #020617 | ✓ |
| bg/card | #0F172A | surface | #0F172A | ✓ |
| bg/subtle | #1E293B | surfaceSubtle | #1E293B | ✓ |
| bg/brand | #2DD4BF | primary | #2DD4BF | ✓ |
| bg/brand-subtle | #042F2E | primarySubtle | #042F2E | ✓ |
| bg/warning | #451A03 | warningSurface | #451A03 | ✓ |
| bg/danger | #450A0A | dangerSurface | #450A0A | ✓ |
| text/primary | #F8FAFC | text | #F8FAFC | ✓ |
| text/secondary | #94A3B8 | textMuted | #94A3B8 | ✓ |
| text/on-brand | #042F2E | onPrimary | #042F2E | ✓ |
| text/brand | #5EEAD4 | primaryText | #5EEAD4 | ✓ |
| text/warning | **#FCD34D** | warning | **#FBBF24** (tokens.ts:112) | ✗ (both pass: 10.4 vs 9.0:1 on bg/warning) |
| text/danger | **#FCA5A5** | danger | **#F87171** (tokens.ts:114) | ✗ (8.5 vs 5.8:1 on bg/danger; 9.4 vs 6.5:1 on bg/card) |
| text/success | **#86EFAC** | success | **#4ADE80** (tokens.ts:116) | ✗ (both pass) |
| border/default | #334155 | border | #334155 | ✓ |
| border/strong | #64748B | borderStrong | #64748B | ✓ |
| border/focus | #5EEAD4 | — | — | missing |
| action/danger | #B91C1C | — | — | missing |
| category/food | #2DD4BF | food | #2DD4BF | ✓ |
| category/transport, books, fun, bills | same as light | same | same | ✓ |
| category/other | **#94A3B8** | other | **#64748B** (tokens.ts:133-136) | ✗ |

Code-only tokens: `borderInput` (documented 3:1 deviation, OK), `scrim`.

Type scale: the 9 Figma styles match size, line height and weight exactly (amount 40/48/700, title 28/34/700, title3 20/26/600, headline 17/22/600, body 16/22/400, bodyStrong 16/22/500, callout 15/20/500, footnote 13/18/400, label 12/16/500). Extra in code: largeTitle, title2 (unused) and subhead.
Spacing (4/8/12/16/24/32) ✓. Radius (8/12/16/24/999) ✓.

## 4. Components: Figma Components page vs `src/components/ui`

| Figma component | Code | Result |
|---|---|---|
| Button Primary/Secondary/Ghost (h52, r12, px24, Headline) | `button.tsx` | ✓. Code adds a `destructive` variant (outline, danger text); Figma has no destructive button variant (Alert Dialog uses red text) |
| Chip Selected/Unselected (h40, px16, pill, check-circle 16, Callout) | `chip.tsx` | ✓ (adds role="button" with chevron, used by the month chip) |
| Segmented Control (track bg/subtle, p3, r10, segment h36 r8, shadow) | `segmented-control.tsx` | ✓ light; dark see #21 |
| Switch | native `@expo/ui` Switch in `rows.tsx:121` | platform (intentional) |
| Text Field (label Callout/secondary, h52, r12, px16, border/default 1) | `text-field.tsx` | ✓ except #18, #24, no focus state (#7) |
| Text Field / Error (2 px text/danger border, alert-circle 16, Caption danger, gap 6) | `text-field.tsx:34-51` | ✓ |
| Password Rules, Step Indicator | `checklist.tsx`, `progress.tsx:36-48` | Step Indicator ✓ (label 12 brand, bars 4 px, gap 6). Password Rules not opened in detail |
| Banner ×4 | `banner.tsx` | ✓ all four |
| Snackbar (text/primary bg, r12, pl16 pr8 py6, check 20, Callout bg/card, Undo Headline brand-subtle, 5 s) | `snackbar.tsx` | ✓ |
| Action Sheet, Alert Dialog | native platform sheets/alerts (not inspected in depth) | platform |
| Sheet Header (grabber, Title/Medium, close 44, pl20 pr8) | `card.tsx:19-29` | #22 |
| Budget Card | `budget-card.tsx` | ✓ light (#6, #9 dark) |
| Expense Row (min 64, px16 py12, gap 12, Body/Strong, Caption secondary) | `expense-row.tsx` | ✓ |
| Category Icon (40 circle, 20 glyph, glyph = text/on-brand) | `card.tsx:32-37` `IconBadge` | glyph colour wrong in dark (#8) |
| List Row (min 52, pl16 pr12 py12, icon 22 brand, chevron 20 secondary) | `rows.tsx:67-95` | #23 only |
| Settings Row (min 56, px16 py10, icon 22, switch) | `rows.tsx:102-129` | ✓ |
| Receipt Thumbnail | `receipt-tile.tsx` | not compared in detail |
| Nav Bar / Status Bar / Tab Bar iOS | system / expo-router Tabs | platform; #10 |

## 5. What matches well
All light semantic tokens, spacing, radius and the 9 type styles match Figma exactly. The banner component (4 tones, icon + title + message, sizes) is a faithful 1:1 build. F1 and F2 copy, banner order and colours match the frames, and all F4 copy matches. The dark-mode surfaces, borders, brand and secondary text in F5/F6 match the Figma dark values pixel-for-pixel. Contrast on the teal card is correct in both modes (white on `#0F766E` 5.47:1; `#042F2E` on `#2DD4BF` 7.77:1). Code deviations that are documented (borderInput, the dark progress fill) are accessibility improvements over Figma.

## 6. Not verified
- No dark-mode screenshots of F1/F2 banners, the over-budget card, the snackbar, the segmented control or the sheets, so #1–#6 and #21 are checked from code and token values only.
- iOS was not run (all screenshots are Android). Tab bar, nav bar, Alert Dialog and Action Sheet fidelity on iOS were not checked.
- Password Rules, Receipt Thumbnail and Action Sheet were not compared node by node.
- The bell button opens `/reports` (`home-screen.tsx:61`, label "Notification settings"); Figma does not show where it should lead. Unverified.
