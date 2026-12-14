# PF App — Codebase Map

Concrete implementation reference. For concepts see ARCHITECTURE.md, for rules see CLAUDE.md.

---

## Folder Structure

```
├── components/          UI components (reusable primitives)
│   ├── glass/           GlassBackdrop, GlassSurface (internal), GlassCard, GlassPill, GlassSheet, GlassScreen, GlassTabBar, useTabBarClearance
│   ├── charts/          GlassLineChart, Sparkline, ChartLegend (react-native-svg)
│   ├── forecast/        AttributionCard, CashflowRow, ChartReadout, ReconciliationOverlay (extracted from ProjectionResultsScreen)
│   ├── list/            AddEntry, GroupedList, GroupedListSection
│   └── rows/            CollectionRowWithActions, InlineRowEditor, SemanticRow, SwipeRowContainer, RowVisual
├── context/             SnapshotContext (central state provider)
├── debug/               Debug utilities (serializeDebugState)
├── domain/              Domain logic
│   ├── kpi/             KPI metric definitions and selection persistence
│   └── scenario/        Scenario types, delta mapping, validation
├── engines/             Core computation (projection, loan, attribution, selectors, insights)
├── fixtures/            Shared test/debug profile fixtures
├── insights/            Interpretation engine (Phase 10)
├── persistence/         Storage, profile migration, export/import
├── projection/          Projection input building, scenario application, chart explanation
├── scenarioState/       Scenario persistence & profile-aware store
├── screens/             All app screens
├── scripts/             check-literals.sh (token hygiene), check-contrast.ts (WCAG), design-shot.js, seed-test-profile.ts
├── ui/                  Theme tokens, formatters, chart geometry
│   ├── theme/           tokens.ts (all raw values), theme.ts (light/dark/solidify), ThemeContext, useTheme, fonts
│   └── charts/          geometry.ts (scales, monotone paths, stacking), svgFont.ts
├── validation/          Projection refactor validation
├── types.ts             Root type definitions
├── constants.ts         App-wide constants
└── navigation.tsx       Tab & stack navigator config
```

---

## Key Types (`types.ts`)

| Type | Purpose |
|------|---------|
| `IncomeItem` | Income entry (name, amount, isActive) |
| `ExpenseItem` | Expense with group assignment |
| `AssetItem` | Asset with balance, growth rate, availability flag |
| `LiabilityItem` | Liability/loan with rate, term, kind |
| `ContributionItem` | Monthly asset contribution |
| `LiabilityReductionItem` | Monthly debt payment |
| `ProjectionInputs` | Projection config: currentAge, endAge, retirementAge, inflationPct, monthlyDebtReduction |
| `SnapshotState` | Full financial snapshot (all items + projection inputs) |
| `GoalConfig` | Goal union: `'fi'` \| `'netWorthMilestone'` \| `'retirementIncome'` |
| `GoalState` | `{ goals: GoalConfig[] }` |
| `ProfileState` | Profile data: snapshotState + scenarioState + goalState + meta |
| `ProfilesState` | All profiles + activeProfileId |

---

## Navigation (`navigation.tsx`)

### Tabs (order reflects actual tab bar order)
| Tab | Label | Root Screen |
|-----|-------|-------------|
| `SnapshotTab` | Today | SnapshotScreen |
| `ProjectionTab` | Forecast | ProjectionResultsScreen |
| `WhatIfTab` | Explore | WhatIfPickerScreen |
| `SettingsTab` | Settings | SettingsScreen |

### Snapshot Stack
Snapshot → GrossIncomeDetail, PensionDetail, NetIncomeDetail, DeductionsDetail, ExpensesDetail, AvailableCashDetail, LiabilityReductionDetail, AssetContributionDetail, MonthlySurplusDetail, AssetsDetail, LiabilitiesDetail, LoanDetail, NetWorthDetail, BalanceDeepDive, **Report** (AccountsScreen)

### What If Stack
WhatIfPicker → ScenarioExplorer, **QuestionAnswer**, ScenarioManagement, ScenarioEditor

### Projection Stack
ProjectionResults → ProjectionSettings, ScenarioManagement, ScenarioEditor, GoalEditor, BalanceDeepDive

### Settings Stack
Settings → ProfilesManagement, A3Validation, ProjectionRefactorValidation, SnapshotDataSummary (last three DEV only)

---

## Engines

### `engines/projectionEngine.ts`
- **Types:** `ProjectionEngineInputs`, `ProjectionSummary`, `ProjectionSeriesPoint`
- **Functions:** `computeProjectionSeries()`, `computeProjectionSummary()`, `computeSingleAssetTimeSeries()`, `computeSingleLiabilityTimeSeries()`
- **Helpers:** `annualPctToMonthlyRate()`, `deflateToTodaysMoney()`, `assertProjectionDeterminism()`

### `engines/loanEngine.ts`
- **Types:** `LoanInputs`, `LoanInit`, `LoanMonthResult`
- **Functions:** `initLoan()`, `stepLoanMonth()`

### `engines/computeA3Attribution.ts`
- **Type:** `A3Attribution`
- **Function:** `computeA3Attribution()`

### `engines/selectors.ts`
- **Income:** `selectGrossIncome()`, `selectPension()`, `selectNetIncome()`
- **Expenses:** `selectExpenses()`, `selectSnapshotExpenses()`, `selectLoanInterestExpense()`, `selectDeductions()`
- **Cash flow:** `selectAvailableCash()`, `selectMonthlySurplus()`, `selectMonthlySurplusWithScenario()`
- **Balance:** `selectAssets()`, `selectLiabilities()`, `selectNetWorth()`, `selectNonLoanLiabilitiesTotal()`, `selectLoanLiabilitiesForProjection()`
- **Contributions:** `selectAssetContributions()`, `selectLiabilityReduction()`, `selectSnapshotLiabilityReduction()`, `selectLoanPrincipalReduction()`
- **Loan rows:** `selectLoanDerivedRows()`
- **Totals:** `selectSnapshotTotals()`
- **Helpers:** `sumFlat()`, `sumAmountMonthly()`, `sumGrouped()`

### `engines/balanceInsights.ts`
- **Functions:** `generateSavingsInsights()`, `generateMortgageInsights()`
- Produces structured insight paragraphs for the Balance Deep Dive screen

### `engines/loanDerivation.ts`
- **Functions:** `monthsBetweenFullMonths()`, `deriveLoanStateAsOfToday()`
- Derives current loan state (remaining balance, term) from original loan terms and start date

---

## Projection Pipeline

| Step | File | Function |
|------|------|----------|
| 1. Snapshot → inputs | `projection/buildProjectionInputs.ts` | `buildProjectionInputsFromState()` |
| 2. Apply scenario | `projection/applyScenarioToInputs.ts` | `applyScenarioToProjectionInputs()` |
| 3. Run simulation | `engines/projectionEngine.ts` | `computeProjectionSeries()` / `computeProjectionSummary()` |
| 4. Interpret results | `insights/interpretProjection.ts` | `interpretProjection()` |
| 5. Chart explanation | `projection/generateChartExplanation.ts` | `generateChartExplanation()` |
| 6. Liquid assets | `projection/computeLiquidAssets.ts` | `computeLiquidAssetsSeries()`, `computeLockedAssetsSeries()` |
| 7. Detect problems | `projection/detectProblems.ts` | `detectProblems()` |
| 8. Back-solve | `projection/backSolve.ts` | Binary-search back-solve for gap-closing levers; `backSolveEarliestRetirement()` |
| 9. Question explanations | `projection/generateQuestionExplanation.ts` | `generateEarliestRetirementExplanation()`, `generateAssetsLongevityExplanation()` |

---

## Interpretation Layer (`insights/interpretProjection.ts`)

- **Input:** ProjectionSeriesPoint[], ProjectionSummary, expenses, age range, GoalConfig[], retirementAge
- **Output:** `InterpretationResult` — headline, subline, trajectory, fiNumber, fiProgress, keyMoments[], goals[], retirementAge, depletionAge?, portfolioLastsYears?
- **Key Moments:** DEBT_FREE, NET_WORTH_POSITIVE, ASSETS_EXCEED_LIABILITIES, NET_WORTH_100K/250K/500K/1M, RETIREMENT_START, PORTFOLIO_DEPLETED
- **Goal Assessment:** status (`on_track` | `off_track` | `achieved`), achievedAge, gap

## Chart Explanation Layer (`projection/generateChartExplanation.ts`)

Separate from `interpretProjection` — generates plain-English narrative paragraphs describing each phase of the projection chart. No UI logic; rendering handled by caller.

- **Input:** `ProjectionEngineInputs`, `ProjectionSummary`, `netMonthlyIncome`, `totalMonthlyExpenses`, `ProjectionSeriesPoint[]`
- **Output:** `ExplanationParagraph[]` — `{ heading, body, kind?: 'warning' }`
- **Phases covered:** Pre-retirement growth, retirement switch, per-asset breakdown, depletion risk warning, locked asset unlock, mortgage payoff, surplus-not-tracked notice

---

## KPI System (`domain/kpi/`)

View-configuration layer for the "Your Projection" dashboard card. Persisted independently of SnapshotContext via AsyncStorage (key: `kpi_selection_v1`).

- **`kpiDefinitions.ts`** — `KpiId`, `KpiData`, `KpiDefinition`, `ALL_KPI_DEFINITIONS` (10 metrics), `DEFAULT_KPI_IDS` (3 defaults)
- **`kpiStorage.ts`** — `loadSelectedKpiIds()`, `saveSelectedKpiIds(ids)` — returns exactly 3 valid IDs, falling back to defaults if saved IDs reference removed metrics

### KpiData fields

`KpiData` bundles: `interpretation`, `projectionSummary`, `currentNetWorth`, `monthlySurplus`, `monthlyExpenses`, `liquidAssets` (immediate + unlocked locked assets at current age), `currentAge`, `endAge`, `bridgeGap?` (post-retirement gap between liquid depletion and next locked-asset unlock).

### KPI Metrics

| ID | Label | Description |
|----|-------|-------------|
| `end_net_worth` | End net worth | Total assets minus liabilities at end of projection |
| `fi_progress` | FI progress | Current net worth as % of FI number (expenses × 25) |
| `debt_free_age` | Debt-free | Age when all liabilities reach zero |
| `nw_at_retirement` | At retirement | Net worth at target retirement age |
| `asset_liab_crossover` | Breakeven age | Age when assets first exceed liabilities |
| `monthly_surplus` | Monthly surplus | Free cash after expenses, contributions, debt payments |
| `liquid_coverage` | Savings last | How long accessible savings (liquid + unlocked) cover current costs; shown as "X yrs · till age Y" |
| `wealth_multiplier` | Wealth × | Net worth multiplier from now to end of projection |
| `total_contributions` | You contribute | Total contributions over full projection period |
| `annual_expenses` | Annual expenses | Current monthly expenses scaled to yearly |

---

## Scenario System

### Domain (`domain/scenario/`)
- **types.ts:** `ScenarioKind` = `'FLOW_TO_ASSET'` | `'FLOW_TO_DEBT'` | `'CHANGE_RETIREMENT_AGE'` | `'REDUCE_EXPENSES'` | `'CHANGE_ASSET_GROWTH_RATE'`, `Scenario` union type, `BASELINE_SCENARIO_ID`
- **delta.ts:** `scenarioToDelta()` → `ProjectionInputDelta`
- **validation.ts:** `validateScenario()`, `isScenarioTargetValid()`
- **templates.ts (Phase 11 + 13.4):** `ScenarioCategory` (`'assets'` | `'liabilities'` | `'events'`), `ScenarioTemplate` type, `SCENARIO_TEMPLATES[]` (6 templates: 4 enabled, 2 coming-soon; grouped by category), `getTemplateById()`

### State (`scenarioState/`)
- **scenarioStore.ts** — high-level API: `getScenarios()`, `saveScenario()`, `deleteScenario()`, `getActiveScenarioId()`, `setActiveScenarioId()`
- **scenarioProfileStore.ts** — profile-aware read/write
- **scenarioPersistence.ts** — AsyncStorage layer

### Screens
- **ScenarioManagementScreen** — list, activate, delete scenarios
- **ScenarioEditorScreen** — create/edit with kind selector, target picker, amount input

---

## Context (`context/SnapshotContext.tsx`)

`useSnapshot()` provides:
- `state` — current SnapshotState
- `profilesState` — all profiles
- `isProfileSwitching` — boolean, true during async profile switch (used to gate renders)
- Setters for all snapshot items (income, expenses, assets, liabilities, contributions, etc.)
- `setGoals()` — goal state mutation
- Profile management (create, switch, rename, delete, reset)
- Export/import

---

## Component Primitives

| Component | Purpose | File |
|-----------|---------|------|
| `GlassScreen` | Screen: safe area → backdrop → header → scroll (+ `footer` slot, tab-bar clearance) | `components/glass/GlassScreen.tsx` |
| `GlassBackdrop` | Gradient + blurred orbs (flat colour under Reduce Transparency) | `components/glass/GlassBackdrop.tsx` |
| `GlassCard` / `GlassPill` / `GlassSheet` / `GlassTabBar` | Glass surfaces (all render through `GlassSurface`) | `components/glass/` |
| `DetailScreenShell` | `GlassScreen` + nav header + help sheet for derived-value screens | `components/DetailScreenShell.tsx` |
| `ScreenHeader` | `large` (tab root) / `nav` (pushed, glass back button) | `components/ScreenHeader.tsx` |
| `SectionHeader` | `card` (in-card label) / `group` (uppercase between cards) | `components/SectionHeader.tsx` |
| `ListRow` | Standard row: leading · title/subtitle · value · chevron | `components/ListRow.tsx` |
| `MoneyText`, `StatTile`, `IconTile`, `ProportionBar`/`Legend` | Money, KPI tile, icon tile, proportional bar + legend | `components/` |
| `Button`, `IconButton`, `SegmentedControl`, `CustomSlider`, `Divider`, `Icon` | Controls (Icon = single Ionicons entry point) | `components/` |
| `GlassField`, `FormField`, `ErrorBanner`, `PickerField` | Inputs, labelled input, validation banner, dropdown-to-sheet | `components/` |
| `ConfirmSheet`, `NameSheet` | Confirmation and single-text prompt sheets | `components/` |
| `CalculationBreakdown` | "How it's calculated / Inputs / Result" trio | `components/CalculationBreakdown.tsx` |
| `CollectionRowWithActions`, `InlineRowEditor`, `ItemEditor`, `SwipeAction` | Editable-collection rows and editors | `components/rows/`, `components/` |
| `InterpretationCard`, `GoalsSection`, `ControlBar` | Forecast KPI tiles, goals list, selector pills | `components/` |
| `GlassLineChart` / `Sparkline` | SVG line/area charts with glow, markers, scrub, tooltip | `components/charts/` |

---

## Persistence (`persistence/`)

- **profileStorage.ts** — load/save profiles, goal validation
- **storage.ts** — low-level AsyncStorage wrapper
- **persistenceModel.ts** — storage schema
- **profileMigration.ts** — data migration across versions
- **exportImport.ts** — export/import infrastructure

KPI selection is persisted separately from the profile via `domain/kpi/kpiStorage.ts` (AsyncStorage key: `kpi_selection_v1`). It is not part of `ProfileState` and survives profile switches.

## Fixtures (`fixtures/`)

Shared test/debug profile fixtures used for in-app testing via "Load Test Profile" in Settings.

- **testProfile.ts** — exports `testProfile: ProfilesState` — Age 43, retiring at 50, with mortgage (£536k @ 2.79%, 31yr), ISA (£185k), Stocks Fund (£30k), Pension (£450k, unlocks 57), net income £8,200/mo, living expenses £3,000/mo

---

## UI Tokens

- **Single source:** `ui/theme/tokens.ts` — `palette`, `fonts`, `typeScale`, `radius`, `spacing`, `size`, `layout`, `blur`, `opacity`, `zIndex`, `chartPadding`, and per-mode `colors`, `glass`, `shadows`, `backdrop`. Assembled in `ui/theme/theme.ts` (`lightTheme`, `darkTheme`, `solidify`); read via `useTheme()` or the static re-exports. See `docs/THEME.md`.
- **Formatters** (`ui/formatters.ts`): `formatCurrencyFull`, `formatCurrencyFullSigned`, `formatCurrencyCompact`, `formatCurrencyCompactSigned`, `formatPercent`
- **Charts:** `react-native-svg` via `components/charts/GlassLineChart` and `ui/charts/geometry.ts` (no chart library).
