# Agent 3: Section C (Expenses) design-fidelity audit

Scope: C1 Expenses list (3:227), C2 Filter sheet (10:955), C3 Search no results (10:1044), C4 Expense detail (10:1103), C5 Delete confirmation (10:1198), C6 Empty list (3:615).
Sources: Figma `get_design_context` + render for each frame; Android Pixel 7 screenshots (1080x2400, ÷2.625 = dp); code at `C:\Freelance\mobile - Copy\src`.
Read-only audit. No repo files changed.

Paths below are relative to `C:\Freelance\mobile - Copy\src\`.

---

## Findings table

| # | Screen | Element | Figma | App (screenshot) | Code (file:line) | Severity | Intentional? |
|---|---|---|---|---|---|---|---|
| 1 | C4 | Receipt block | "Receipt Thumbnail" card (8:146): 64×84 paper thumbnail on the left. On the right: "Receipt attached" (16 Medium), "Campus Café · 1.2 MB" (13), then text links Retake (brand) and Remove (danger). | A tall 160dp grey tile with a centred receipt icon, then two 52dp outlined buttons with icons ("Retake" secondary, "Remove" red). There is no "Receipt attached" title and no file meta line. | `features/expenses/screens/expense-detail-screen.tsx:143-157`. `features/expenses/components/receipt-tile.tsx:24-55` already builds the Figma thumbnail card (meta reads "Photo · 1.2 MB"), but the detail screen does not use it. | High | Partly: the placeholder image is intentional; the layout and missing text are not |
| 2 | C4 | Category / Date rows | List Row with a value and a chevron-right (navigation rows, pr 12) | Values shown but no chevrons. The rows are read-only. | `expense-detail-screen.tsx:138-139` (no `onPress`); `components/ui/rows.tsx:69-78` drops the chevron when there is no onPress | Medium | No (in the design the rows are tappable) |
| 3 | C4 | "Receipt" section label | "Receipt", Callout 15/20 Medium, text/secondary, sentence case | "RECEIPT", 12 Medium, uppercase | `expense-detail-screen.tsx:142` uses `SectionLabel` (`components/ui/rows.tsx:28-35`, uppercase label variant) | Medium | No |
| 4 | C2 | Section labels "Date range / Categories / Sort by" | Callout 15/20 Medium, text/secondary #475569 | Headline 17 semibold, text/primary (dark, larger) | `features/expenses/screens/expense-filter-screen.tsx:83,101,110` (`variant="headline"`, default colour) | Medium | No |
| 5 | C2 | Action buttons | Reset and "Show N results" are equal width (flex 1 each, 165pt) | Reset ≈94dp (intrinsic width), Show ≈257dp | `expense-filter-screen.tsx:116` (Reset has no `style={styles.fill}`) | Medium | No |
| 6 | C2 | Sheet vertical rhythm | Content pt 8, gap 14 between label/control/label | About 24dp between the header and "Date range". About 24dp between each control and the next label (gap 12 + marginTop 12). The sheet is about 530dp tall vs 479 in Figma. | `expense-filter-screen.tsx:82` (`padding: spacing.xl, gap: spacing.md`), `:101,:110` (`marginTop: spacing.md`); `components/ui/card.tsx:22` (header paddingTop 12) | Medium | No |
| 7 | C3 | Header, filter button and chips during search | No-results frame shows only the "Expenses" title, the focused search and the result block. There is no + button and no chip row. | The + button, the sliders button and the whole chip row stay visible | `features/expenses/screens/expenses-screen.tsx:172,179-184,188-200` (only hidden for `firstRun`) | Medium | No (unconfirmed design intent) |
| 8 | C6 | Header / duplicate add action | No title or + button: only the centred empty state with one primary "+ Add first expense" button ("one primary per screen") | "Expenses" title and a filled + button above the empty state. That makes two add actions. | `expenses-screen.tsx:168-173` (always rendered) | Medium | No |
| 9 | C6 | Vertical position | Empty state is vertically centred in the content area (`justify-center`). The halo top sits at about 282/844. | Top-aligned: the halo starts about 131dp from the top, leaving a large empty area below | `expenses-screen.tsx:211` (wrapper has flexGrow but does not centre); `components/ui/empty-state.tsx:26,44` (no `flex:1/justifyContent:center`) | Medium | No |
| 10 | C1/C2/C3 | Filter entry point | No separate filter button. Search is full width; the chip row ("Filters" link) opens the sheet. | Search is narrowed and a sliders (tune) icon button sits next to it | `expenses-screen.tsx:175-185` | Medium | No (product addition; confirm with design) |
| 11 | C1 | Active-filter indicator | n/a in Figma | The sliders icon only changes colour (#0F172A → #0F766E) when filters or sort are active. There is no badge or count shown. Sort ≠ newest is signalled by colour alone. | `expenses-screen.tsx:179-183` | Medium | No (breaks the AGENTS.md "don't encode meaning through color alone" rule; the a11y label carries the count) |
| 12 | C1 | "This month" chip | Selected chip with a leading check icon (Chip description: "Selected state adds a check icon") | Brand fill, no check, trailing chevron-down | `components/ui/chip.tsx:43,47` (`role="button"` branch); `expenses-screen.tsx:195` | Medium | Probably deliberate (it opens the sheet) but differs from Figma |
| 13 | C1 | "EARLIER THIS WEEK" header | No total ("EARLIER THIS WEEK") | "EARLIER THIS WEEK · −715.50 LYD" | `expenses-screen.tsx:78`, `features/expenses/model/expense-list.ts:55-61` (total always appended) | Low | No |
| 14 | C1 | Row subtitle in "Earlier this week" | "Fun · Sat, 8 Nov" (date only) | "Books · Thu, 3 Dec, 4:45 PM" (date + time) | `expense-list.ts:64` | Low | No |
| 15 | C1 | Row separators | No dividers between rows in a group card | Hairline dividers inset 68dp | `expenses-screen.tsx:96,235` | Low | No |
| 16 | C1 | Spacing | Gap 16 between search, chips, first header and groups | Search → chips about 13dp. Chips → first header about 24dp (chip paddingVertical 12 + header paddingTop 12). Group → next header about 20dp (row marginBottom 8 + header paddingTop 12). | `expenses-screen.tsx:76,93,193` | Low | No |
| 17 | C1 | Add (+) button size | 44×44 circle, 22 icon | 40dp circle (measured ≈39dp); touch target is 48 via hitSlop | `components/ui/icon-button.tsx:24` (`diameter = 40` for filled) | Low | No |
| 18 | C1 | Group card border | 1px border/default | Hairline (≈0.38dp on Pixel 7), so it looks fainter | `expenses-screen.tsx:92-93,234` | Low | No |
| 19 | C1/C3 | Search field | 44 tall, 20 icon. Focused state: white fill, **2px border/focus #0D9488**, clear button 36 box. | 48dp (Android min target), 18 icon. Outline is 1.5px #0F766E and appears when the field has text, not on focus. | `components/ui/search-field.tsx:16,28,32,59`; `theme/tokens.ts` has no `border/focus` token | Low | Height: yes (48dp target). Colour/width/trigger: no |
| 20 | C3 / C6 | Empty-state halo size | C3: 80 halo / 36 icon. C6: 96 halo / 44 icon. | 88 halo / 40 icon on both (measured 88dp) | `components/ui/empty-state.tsx:29,47` | Low | No (one size cannot match both frames) |
| 21 | C3 / C6 | Empty-state gaps | Uniform 12 between halo, title, message and button | Halo → title 16, title → message 8, message → button 20 | `empty-state.tsx:26,28,38` | Low | No |
| 22 | C4 | "Delete expense" button | Outlined danger, text only | Adds a trash icon | `expense-detail-screen.tsx:163` | Low | No |
| 23 | C4 | Detail rows divider | None | Hairline divider between Category and Date | `components/ui/rows.tsx:19` | Low | No |
| 24 | C4 | Hero badge icon | 20 icon inside 56 badge | Icon is size/2 = 28 | `components/ui/card.tsx:35` | Low | No |
| 25 | C4 | Nav bar | iOS: "‹ Expenses" back, centred "Expense", trailing text "Edit" | Android: arrow back, left-aligned "Expense", pencil icon button | `expense-detail-screen.tsx:116-125`; `app/(app)/(tabs)/expenses/_layout.tsx:24` | Low | Yes (platform; iOS branch renders "Edit" text) |
| 26 | C2 | Grabber | 36×5 grabber, border/strong | No grabber on Android | `app/(app)/_layout.tsx:35` (`sheetGrabberVisible` is honoured on iOS only, as far as I know; unverified on iOS) | Low | Likely platform |
| 27 | C2 | Sheet radius / scrim | Top radius 16; scrim rgba(2,6,23,0.45) | Radius about 24; native dim looks lighter | `app/(app)/_layout.tsx:37`; scrim is native (token `scrim` rgba(15,23,42,0.4) in `theme/tokens.ts:96` is not used here) | Low | Partly (native sheet) |
| 28 | C5 | Android confirm dialog | Custom action sheet: "Delete expense" in red, separate bold "Cancel" | Native AlertDialog with "CANCEL / DELETE". DELETE is teal because Android ignores `style: "destructive"`. | `expense-detail-screen.tsx:42-46` | Low | Yes (known deviation) |
| 29 | C1 | Swipe Delete action (code only) | 88 wide, danger fill, 20 trash, "Delete" 12 Medium white, gap 2 | Not captured in a screenshot | `features/expenses/components/swipeable-expense-row.tsx:10,37-42,54` (gap 4) | Low | No (gap only; otherwise matches) |

---

## Per-screen notes

### C1 Expenses list
- Matches: title "Expenses" (Title/Large 28/34 bold), filled brand + button, search placeholder "Search expenses", chip order This month / Food / Transport / Books / (Fun, Bills, Other scroll), uppercase section header format "YESTERDAY · −47.00 LYD" (12 Medium, text/secondary), group cards with 16 radius, 40dp category badges with category colours (#0D9488, #6366F1, #F97316, #DB2777 match the Figma variables), title 16 Medium, subtitle "Food · 1:20 PM" (13 Regular, secondary), amount with a U+2212 minus in neutral text, row min height 64 (measured ≈67dp), tab bar with Expenses active.
- Data differences (Yesterday vs Today, "cafe" vs "café", extra rows) are sample data and not defects.
- Sticky headers, pull to refresh and scroll-to-top on filter change are code-only behaviours. I did not check them against the design.

### C2 Filter sheet
- Matches: title "Filter & sort" (Title/Medium 20), close X 22 in a 44+ box, segmented controls (track #F1F5F9, padding 3, radius 10; selected segment white, radius 8, shadow 0/1/3 0.08; 36dp segments measured ≈35dp), options "This month / Last month / Custom" and "Newest / Oldest / Amount", categories Food, Transport, Books, Fun, Bills, Other as wrapping chips with a check icon when selected, Reset (secondary, border/strong) + "Show N results" (primary, 52dp, measured 52dp), live result count with "Show results" while fetching.
- Figma shows Food and Books preselected. That is an example state, not a defect.
- Code-only: the "Custom" range shows a month stepper (prev/next IconButtons, `expense-filter-screen.tsx:87-99`). There is no Figma frame for it.

### C3 Search – no results
- Copy matches exactly: `No results for “<query>”` with curly quotes; "Check the spelling, or search by category, note or amount (e.g. “Food” or “18.50”)."; secondary "Clear search" button, centred, intrinsic width. Title 20 semibold, message 16 regular secondary, brand-subtle halo with brand search icon.
- The clear (x) button inside the field is 48dp (Figma 36). That is acceptable because Android needs a 48dp touch target.
- Code-only states with no frame in section C: "No matching expenses" (category filter, `expenses-screen.tsx:132-142`), "No expenses in <Month>" (`:143-153`), load error "Couldn’t load your expenses" (`:109-120`, probably F4), loading spinner (`:108`).

### C4 Expense detail
- Matches: 56dp category badge (measured 56dp), amount Display 40/48 bold "−18.50 LYD", note in body/secondary, Category/Date rows with teal 22 icons and secondary values, date format "<Relative day>, h:mm a", full-width outlined danger "Delete expense" 52dp at the bottom, tab bar still visible (own stack in the Expenses tab).
- The receipt block (finding 1) is the largest visual gap. `ReceiptTile` "attached" already matches Figma 8:146 (thumbnail 64×84 with the 6 lines at 44/44/26/44/44/26, gap 14, padding 12, radius md, Retake/Remove as 44pt text links), so reusing it would close most of the gap.
- With no receipt, the detail screen shows a plain secondary "Add receipt photo" button (`expense-detail-screen.tsx:159`). That state is code-only; the form uses the dashed B2 tile instead.

### C5 Delete confirmation
- Copy matches Figma: title "Delete this expense?", message "<name> – <amount> will be removed. You can undo for 5 seconds." (en dash, amount without the minus sign, as in Figma). iOS uses an ActionSheet with "Delete expense" (destructive) and "Cancel". Android uses an Alert with Cancel/Delete. Both are intentional.
- The undo promise holds: the snackbar "Expense deleted" with "Undo" lasts 5 s (`components/ui/snackbar.tsx:27`), doubled when a screen reader is on. The DELETE request is sent only after the snackbar is dismissed (`features/expenses/hooks/use-delete-expense.ts:30-43`).
- Swipe-to-delete in the list deletes immediately with the same Undo snackbar and no dialog. That matches the "Swipe left reveals Delete" description. A screen-reader "Delete" action is exposed on the row (`swipeable-expense-row.tsx:47`).
- iOS action sheet: not verified on a device.

### C6 Empty list
- Copy matches: "No expenses yet"; "Log your first one – it takes about 5 seconds. Your dashboard fills in as you go." (en dash); primary button with a plus icon, "Add first expense", full width (measured 331dp vs Figma 326).
- The mismatches are the extra header and + button, and the top alignment (findings 8, 9).
- `C6-empty-home.png` is the Home dashboard, which is outside section C. It shows a separate small empty state: "No expenses yet" / "Log your first purchase to see what you have left to spend.", with no action button because "+ Add expense" sits above it. I did not compare it to a Figma frame because none was in my scope.

---

## Not verified
- iOS rendering (ActionSheet, sheet grabber, "Edit" text button, SF Symbols): only Android screenshots were provided.
- The swipe-revealed Delete state, the Undo snackbar, dark mode, large text (stacked row layout in `expense-row.tsx:50-58`), and the filter sheet "Custom" stepper: these were not in the screenshots and were reviewed in code only.
- Exact scrim alpha and sheet corner radius on Android are estimated from pixels.
