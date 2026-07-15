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

## Phase 1 — Foundations (changes every screen at once)

- [ ] `ui/theme/theme.ts` — new typography scale (system font), Urban Slate light +
      dark colour palettes, real shadow tokens
- [ ] `ui/theme/palettes.ts` — six tab palettes rebuilt from Urban Slate family
- [ ] `App.tsx` — remove Virgil font loading; system font in navigation theme
- [ ] `navigation.tsx` — tab bar / header styling, remove Virgil

## Phase 2 — Shared primitives (APIs unchanged, rendering cleaned)

- [ ] `SketchBackground` → flat clean background (no hatch lines)
- [ ] `SketchCard` → clean card: white fill, hairline border, subtle shadow
- [ ] `SketchCircle` → clean circle (border ring)
- [ ] `SketchLine` → straight 1px line
- [ ] `SketchHighlight` → soft rounded tint block
- [ ] `SketchBranch` → smooth clean curves + crisp arrowheads (no wobble)
- [ ] `SketchCurvedArrow` → smooth clean curve + crisp arrowhead
- [ ] `SketchSegmentedControl` → modern segmented control (pill on selected segment)
- [ ] `ScreenHeader` — remove Virgil, professional header treatment
- [ ] `DetailScreenShell` — help-sheet typography cleanup
- [ ] `Divider`, `CustomSlider`, `SwipeAction`, `EditorActionGroup`,
      `InlineRowEditor`, `ItemEditor`, `InterpretationCard`, `ControlBar`,
      `ItemActiveCheckbox`, `AssumptionsPill`, `SectionCard`, `SectionHeader`,
      `GroupHeader`, `CashflowFlowchart` + cashflow cards — sweep for sketch
      styling and hardcoded colours

## Phase 3 — Screen-by-screen verification (all 33 screens)

Each screen: apply fixes for any residual sketch styling / hardcoded colours,
then verify visually via the browser loop (below).

### Today tab (Snapshot stack)
- [ ] SnapshotScreen (cashflow flowchart + balance sheet)
- [ ] GrossIncomeDetailScreen
- [ ] PensionDetailScreen
- [ ] NetIncomeDetailScreen
- [ ] DeductionsDetailScreen
- [ ] ExpensesDetailScreen
- [ ] AvailableCashDetailScreen
- [ ] LiabilityReductionsDetailScreen
- [ ] ContributionsDetailScreen (Asset contributions)
- [ ] MonthlySurplusDetailScreen
- [ ] AssetsDetailScreen
- [ ] LiabilitiesDetailScreen
- [ ] LoanDetailScreen
- [ ] NetWorthDetailScreen
- [ ] BalanceDeepDiveScreen (charts)
- [ ] AccountsScreen (Report)
- [ ] SingleValueDetailScreen (shared detail template)
- [ ] EditableCollectionScreen (shared collection template)

### Forecast tab (Projection stack)
- [ ] ProjectionResultsScreen (KPIs, chart, explanation)
- [ ] ProjectionSettingsScreen
- [ ] GoalEditorScreen
- [ ] ProblemOptionsScreen

### Explore tab (What If stack)
- [ ] WhatIfPickerScreen (template cards)
- [ ] ScenarioExplorerScreen (sliders + chart)
- [ ] QuestionAnswerScreen
- [ ] ScenarioManagementScreen
- [ ] ScenarioEditorScreen

### Settings tab
- [ ] SettingsScreen
- [ ] ProfilesManagementScreen
- [ ] SnapshotDataSummaryScreen
- [ ] A3ValidationScreen
- [ ] ProjectionRefactorValidationScreen

### Entry
- [ ] EntryScreen (onboarding/entry chart)

## Phase 4 — Docs & cleanup

- [ ] Remove `assets/fonts/Virgil-Regular.ttf` + expo-font loading if unused
- [ ] Update `docs/THEME.md` (new palette values, shadow/typography status)
- [ ] Update `CLAUDE.md` new-screen checklist (SketchBackground wording)
- [ ] `npx tsc --noEmit` clean
- [ ] Final visual pass over all tab roots

---

## Verification loop (no user intervention needed)

1. `npx expo start --web` (Metro, react-native-web) on a fixed port.
2. Playwright + pre-installed Chromium at iPhone viewport (390×844).
3. Navigate tab-by-tab and into every stack screen via accessibility labels /
   text selectors; screenshot each to `scratchpad/screens/<name>.png`.
4. Review screenshots, fix, re-run until every checklist item passes.
5. Caveat: native-only modules (haptics, gestures) may degrade on web — visual
   layout is what's being verified. Final device check happens in Expo Go /
   TestFlight by the user at the end.

## Deliverable

- Every checklist box ticked, `tsc` clean, screenshots of all screens in the
  new design attached to the final summary.
- Committed and pushed to `claude/finance-app-design-refresh-55cpns`.
