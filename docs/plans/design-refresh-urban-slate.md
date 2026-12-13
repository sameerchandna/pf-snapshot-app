# Design Refresh — Urban Slate

Goal: replace the hand-drawn "sketch" look (Virgil font, hatched backgrounds, wobbly
borders, bright per-tab pastels) with a clean, modern, professional design based on the
**Urban Slate** palette. Calm and sophisticated, not typical fintech.

## Palette (single source of truth)

| Token role | Hex | Name |
|---|---|---|
| Light surface / app background family | `#E9E6E7` | Light grey |
| Dark warm grey — primary text family | `#5E5653` | Umber grey |
| Slate blue — primary accent | `#6B7C98` | Slate blue |
| Mid grey-slate — secondary text/icons | `#7B7F8A` | Grey slate |
| Warm taupe — secondary accent | `#AB978C` | Taupe |

All colours are defined **only** in `ui/theme/theme.ts` (semantic tokens) and
`ui/theme/palettes.ts` (per-tab accents). Swapping the palette later = editing these
two files only. No screen may hardcode a colour.

## Design language

- **Typography:** system font (SF Pro on iOS), weights 400/600/700. No Virgil anywhere.
- **Surfaces:** flat app background (`#F2F0F1` family), white cards, 1px hairline
  borders, subtle real shadows. No hatching, no wobble.
- **Radius:** keep existing scale (cards 10–12px). Clean geometry.
- **Accents:** slate blue for interactive/brand, taupe for the Forecast tab, greys
  elsewhere. Semantic green/red stay but muted to fit the palette.
- **Per-tab identity:** kept, but as subtle accent shifts within the Urban Slate
  family instead of loud pastel backgrounds.

---

## Execution notes (state as of the foundations commit)

- Design preview approved direction: see the "Urban Slate design preview"
  artifact shared in the session (3 phone mockups). Reference intent:
  white cards + hairline neutral borders + soft shadows; semantic colour
  moves from card *borders* to *value text* (e.g. cashflow flowchart nodes).
- Pre-existing `tsc --noEmit` errors exist on the base commit in 12 files
  (ControlBar, kpiDefinitions, index.ts, persistence/*, several screens) —
  out of scope; do not fix or worry about them. Only keep the error count
  from growing.
- `useTheme()` always returns light theme (`useTheme.ts`) — dark palette is
  defined but unused; light mode is what's being verified.

## Phase 1 — Foundations (changes every screen at once)

- [x] `ui/theme/theme.ts` — new typography scale (system font), Urban Slate light +
      dark colour palettes, real shadow tokens
- [x] `ui/theme/palettes.ts` — six tab palettes rebuilt from Urban Slate family
- [x] `App.tsx` — remove Virgil font loading; system font in navigation theme
- [x] `navigation.tsx` — tab bar / header styling, remove Virgil

## Phase 2 — Shared primitives (APIs unchanged, rendering cleaned)

- [x] `SketchBackground` → flat clean background (no hatch lines)
- [x] `SketchCard` → clean card: white fill, hairline border, subtle shadow
- [x] `SketchCircle` → clean circle (border ring)
- [x] `SketchLine` → straight 1px line
- [x] `SketchHighlight` → soft rounded tint block
- [x] `SketchBranch` → smooth clean curves + crisp arrowheads (keep the exact
      bezier geometry, drop the wobble noise and the second pass)
- [x] `SketchCurvedArrow` → smooth clean curve + crisp arrowhead (same approach)
- [x] `SketchSegmentedControl` → modern segmented control (neutral track,
      selected segment = white pill + small shadow + accent text)
- [x] `CashflowFlowchart` → nodes get neutral `border.default` borders; move
      semantic colour to value text (deductions/expenses → domain.liability,
      pension/reduce-liabilities/increase-assets → domain.asset,
      available cash/remaining → brand.primary, income rows → text.primary)
- [x] `ScreenHeader` — remove Virgil, professional header treatment
- [x] `DetailScreenShell` — help-sheet typography cleanup
- [x] `Divider`, `CustomSlider`, `SwipeAction`, `EditorActionGroup`,
      `InlineRowEditor`, `ItemEditor`, `InterpretationCard`, `ControlBar`,
      `ItemActiveCheckbox`, `AssumptionsPill`, `SectionCard`, `SectionHeader`,
      `GroupHeader`, `CashflowFlowchart` + cashflow cards — sweep for sketch
      styling and hardcoded colours

## Phase 3 — Screen-by-screen verification (all 33 screens)

Each screen: apply fixes for any residual sketch styling / hardcoded colours,
then verify visually via the browser loop (below).

### Today tab (Snapshot stack)
- [x] SnapshotScreen (cashflow flowchart + balance sheet)
- [x] GrossIncomeDetailScreen
- [x] PensionDetailScreen
- [x] NetIncomeDetailScreen
- [x] DeductionsDetailScreen
- [x] ExpensesDetailScreen
- [x] AvailableCashDetailScreen
- [x] LiabilityReductionsDetailScreen
- [x] ContributionsDetailScreen (Asset contributions)
- [x] MonthlySurplusDetailScreen
- [x] AssetsDetailScreen
- [x] LiabilitiesDetailScreen
- [x] LoanDetailScreen
- [x] NetWorthDetailScreen
- [x] BalanceDeepDiveScreen (charts)
- [x] AccountsScreen (Report)
- [x] SingleValueDetailScreen (shared detail template)
- [x] EditableCollectionScreen (shared collection template)

### Forecast tab (Projection stack)
- [x] ProjectionResultsScreen (KPIs, chart, explanation)
- [x] ProjectionSettingsScreen
- [x] GoalEditorScreen
- [x] ProblemOptionsScreen

### Explore tab (What If stack)
- [x] WhatIfPickerScreen (template cards)
- [x] ScenarioExplorerScreen (sliders + chart)
- [x] QuestionAnswerScreen
- [x] ScenarioManagementScreen
- [x] ScenarioEditorScreen

### Settings tab
- [x] SettingsScreen
- [x] ProfilesManagementScreen
- [x] SnapshotDataSummaryScreen
- [x] A3ValidationScreen
- [x] ProjectionRefactorValidationScreen

### Entry
- [x] EntryScreen (onboarding/entry chart)

## Phase 4 — Docs & cleanup

- [x] Remove `assets/fonts/Virgil-Regular.ttf` + expo-font loading if unused
      (dependency removed from package.json + app.json plugins)
- [x] Update `docs/THEME.md` (new palette values, shadow/typography status)
- [x] Update `CLAUDE.md` new-screen checklist (SketchBackground wording)
- [x] `npx tsc --noEmit` clean (no new errors vs. baseline — same 12-file/49-error
      baseline before and after this refresh)
- [x] Final visual pass over all tab roots (screenshots reviewed, all consistent)

## Status: COMPLETE

All phases done, committed, and pushed to `claude/finance-app-design-refresh-55cpns`.

---

## Verification loop (no user intervention needed)

Harness is committed at `scripts/design-shot.js`. Exact steps:

1. One-time setup (already done in the current session, repeat if environment
   is fresh): `npm install` then `npm i --no-save playwright-core`
   (`react-native-web`, `react-dom`, `@expo/metro-runtime` are in package.json).
2. Start the web server once, in the background:
   `CI=1 npx expo start --web --port 8090`  (wait ~25s, then
   `curl -s -o /dev/null -w "%{http_code}" http://localhost:8090` → 200).
3. Screenshot a screen:
   `node scripts/design-shot.js <name> [tap:<text>] [scroll:<px>] ...`
   e.g. `node scripts/design-shot.js settings tap:Settings`
   or   `node scripts/design-shot.js expenses tap:Expenses`.
   Output lands in `screenshots/<name>.png` (git-ignored). Read the PNG to
   review it visually.
4. Data: fresh profile shows £0 everywhere. First tap Settings → "Load Test
   Profile" once to populate realistic data (persists in browser localStorage
   for subsequent runs in the same browser context; the harness launches a
   fresh context each run, so prefer asserting layout on the £0 profile or
   load the test profile within the same run via tap actions).
5. Review screenshot, fix code, re-run (Metro in CI mode does not hot-reload —
   restart the server after code changes), tick the checklist box.
6. Caveat: native-only modules (haptics, gestures) may degrade on web — visual
   layout is what's being verified. Final device check happens in Expo Go /
   TestFlight by the user at the end.

## Deliverable

- Every checklist box ticked, `tsc` clean, screenshots of all screens in the
  new design attached to the final summary.
- Committed and pushed to `claude/finance-app-design-refresh-55cpns`.
