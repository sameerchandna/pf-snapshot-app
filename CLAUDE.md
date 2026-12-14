# PF Snapshot App — Claude Guide

## What this app is
A local-only personal finance snapshot and projection tool. Users enter their income, expenses, assets, and liabilities to see a current financial snapshot, run multi-year projections, and model "what-if" scenarios. No cloud, no transaction tracking, no advice — purely observational.

## Read before making any significant change
- [docs/CODEBASE_MAP.md](docs/CODEBASE_MAP.md) — file paths, types, functions, navigation routes (read this first)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — data flow and ownership model (Snapshot → Projection → Scenarios → Attribution)
- [docs/INVARIANTS.md](docs/INVARIANTS.md) — correctness rules that must never be violated
- [docs/CHANGE_PROTOCOL.md](docs/CHANGE_PROTOCOL.md) — when docs must be updated before implementation
- [docs/THEME.md](docs/THEME.md) — design token system
- [docs/SYSTEM.md](docs/SYSTEM.md) — product scope and boundaries

---

## UI Rules (mandatory, no exceptions)

**Every colour, spacing, radius, shadow, blur, opacity, size and type style lives only in `ui/theme/tokens.ts` (light + dark).** Screens and components read them through `useTheme()` (`theme.colors`, `theme.glass`, `theme.spacing`, …) or, in module-level `StyleSheet.create`, through the static re-exports of `ui/theme/theme.ts` (`typography`, `radius`, `spacing`, `layout`, `size`, `opacity`, `zIndex`). Nothing hard-coded: no hex/rgba, no numeric `padding/margin/gap/width/height/borderRadius/borderWidth/opacity/fontSize/fontWeight/lineHeight`, no `fontFamily`. Allowed: `0`, `flex`, percentage strings, `StyleSheet.hairlineWidth`, computed geometry (`size / 2`) and chart maths in `ui/charts/geometry.ts`. Need a new value? Add a token (both modes), then use it.

Verify with `bash scripts/check-literals.sh` — every section must report `0`.

### Screen structure
- Screens render `GlassScreen` (`components/glass`) with a `ScreenHeader` (`large` for tab roots, `nav` for pushed screens). `DetailScreenShell` wraps `GlassScreen` for the derived-value detail screens.
- Content is `GlassCard`s. Group labels use `SectionHeader variant="group"`, in-card labels `SectionHeader variant="card"`.
- Spacing between blocks: `theme.layout.cardGap` / `theme.layout.sectionGap`; component internals: `theme.spacing.*`.
- Bottom sheets and confirmations: `GlassSheet`, `ConfirmSheet`, `NameSheet`, `PickerField`. Never hand-roll a `Modal`.

### Reuse before you write
`GlassCard`, `GlassPill`, `GlassSheet`, `GlassScreen`, `Button`, `IconButton`, `IconTile`, `ListRow` (and `rows/*` for editable lists), `MoneyText`, `StatTile`, `ProportionBar`/`Legend`, `SegmentedControl`, `GlassField`/`FormField`, `ErrorBanner`, `CalculationBreakdown`, `GlassLineChart`/`Sparkline`/`ChartLegend`. Extend one of these instead of restyling inline or adding a near-duplicate.

### Formatters
- All currency and percentage formatting from `ui/formatters.ts` (use `MoneyText` for money). Snapshot screens use full currency, Projection / Explore / chart screens use compact — do not mix. No local formatting helpers.

### Typography
- Use `theme.typography.*` spreads only. Tokens: `display`, `title`, `greeting`, `lede`, `valueLarge`, `valueMedium`, `value`, `navTitle`, `button`, `rowTitle`, `rowValue`, `label`, `body`, `input`, `cardLabel`, `eyebrow`, `pill`, `bodySmall`, `legend`, `caption`, `tick`, `tabLabel`, `groupTitle`. Weights are baked into the Geist `fontFamily` of each token — never override `fontWeight`. SVG chart text uses `svgFont(typography.X)`.

### Colours, radii, pressed states
- Colours: `theme.colors.*` / `theme.glass.*` only. Pressed state is a fill change (`pressedFill`, `surface.pressed`), never opacity. Opacity tokens are for disabled/dimmed/SVG layers.
- Radii: `theme.radius.*` (`none, track, small, segment, medium, iconTile, large, card, sheet, pill`). Circles use computed `size / 2`.

### Light / dark / accessibility
- Both modes come from the same tokens; the Settings override is System / Light / Dark (default System). Reduce Transparency swaps in `solidify(theme)` — components never branch on it. `npx tsx scripts/check-contrast.ts` must pass.

---

## Architecture rules (things that must not be violated)

- **Snapshot** is the single source of truth. Only mutated via explicit `SnapshotContext` setters. Never touched by projection or scenario logic.
- **Projection** is ephemeral — computed from Snapshot + assumptions, never persisted, never mutates Snapshot.
- **Scenarios** modify projection inputs only — reversible, one active at a time, fall back to baseline if invalid.
- **Attribution** is observational — never mutates any state.
- **Flow vs Stock** — flows affect stocks only through explicit rules. Monthly surplus does not auto-accumulate into asset balances.
- **Doctrine changes** (anything altering system meaning or invariants) require updating the relevant docs/ file before writing code.

---

## New screen checklist
1. `GlassScreen` + `ScreenHeader` (`large` tab root / `nav` pushed). Fixed action bars go in the `footer` slot.
2. Content in `GlassCard`; labels via `SectionHeader`; rows via `ListRow` (editable lists: `CollectionRowWithActions` inside a `GlassCard padding="none"`).
3. Money via `MoneyText` or `ui/formatters.ts`; charts via `GlassLineChart` (react-native-svg, no chart library).
4. Sheets via `GlassSheet`; inputs via `GlassField` / `FormField`; buttons via `Button` / `GlassPill`.
5. No literals — run `bash scripts/check-literals.sh`.

---

## Safe to change
- UI styling and layout of any screen
- Detail screens and their row configurations
- Formatters, spacing tokens, theme colours
- Navigation structure

## Do not touch without care
- `engines/projectionEngine.ts` — core simulation logic
- `engines/loanEngine.ts` — amortisation and loan calculations
- `engines/computeA3Attribution.ts` — A3 attribution reconciliation math
- `context/SnapshotContext.tsx` setters — mutation boundary
- Any core invariant listed in `docs/INVARIANTS.md`

If a proposed change touches these, re-read `docs/INVARIANTS.md` and `docs/CHANGE_PROTOCOL.md` first.
