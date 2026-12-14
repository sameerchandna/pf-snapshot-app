# Mono Glass Redesign Plan

**Branch:** `design/mono-glass` · **Replaces:** Urban Slate (`docs/plans/design-refresh-urban-slate.md`)
**Design sources:** `/workspace/pf-snapshot-design/mockups/f_monoglass_*.png` (light), `g_monoblackglass_*.png` (dark). The exact CSS is in `src/mono.py`, which is layered over `src/glass.py` (layout) and `src/build.py` (base, tab icons). Brand neutrals come from `webref/pf-web-app/src/app/globals.css` (shadcn neutral).
**Scope:** This is a visual change only. The finance, projection, scenario and attribution logic stays exactly as it is, and so do the persistence and the `SnapshotContext` setters. The mockup figures are examples. Every number on screen comes from the existing selectors and pipeline.

### Facts found during the survey (they affect the plan)
- `ui/theme/useTheme.ts` **always returns `lightTheme`**. Dark mode has never been wired up, and the `ThemeContext` override in Settings is ignored.
- `app.json` has `"userInterfaceStyle": "light"`. This must become `"automatic"`, otherwise `useColorScheme()` always returns `light`.
- **`expo-blur` is NOT installed.** Only `expo-linear-gradient` is. Add it with `npx expo install expo-blur`. Also add `@expo-google-fonts/geist`.
- RN 0.81 with the New Architecture supports the `boxShadow` style prop, including multiple, inset and spread shadows, on iOS, Android and web. That lets the mockup's layered shadows map 1:1 to tokens.
- Per-tab colours come from `ui/theme/palettes.ts`, which is all hard-coded hex. It is used by about 35 files through `useScreenPalette()`, plus the `withEntryPalette` and `withTealPalette` wrappers in `navigation.tsx`.
- Two icon libraries are in use: Ionicons through `components/Icon.tsx`, and `phosphor-react-native` imported directly in 8 files.
- Victory is used in 3 screens: `ProjectionResultsScreen` (line chart, scatter, marker), `ScenarioExplorerScreen` (baseline vs scenario lines) and `BalanceDeepDiveScreen` (stacked areas and lines).
- **Dead code, with zero importers:** `GroupHeader`, `RowActionIcon`, `SketchArrow`, `list/List` and `list/Row` (each imports only the other), `cashflow/CashflowHeroValue`, `ui/utils/getMutedBorderColor`, and the `@react-navigation/stack` dependency. `ProfilesManagementScreen` is not registered in any navigator, so it can't be reached.

---

## 1. Tokens, typography and modes

### File layout (`ui/theme/` is the single source)
| File | Contents |
|---|---|
| `ui/theme/tokens.ts` | **All raw values.** `palette` (neutral, sky, green and red ramps), `fonts`, `typeScale`, `spacing`, `layout`, `radius`, `size` (icon tile, avatar, tab bar, CTA height, slider), `blur`, `opacity`, `zIndex`, plus the semantic maps per mode: `colors.light/dark`, `glass.light/dark`, `shadows.light/dark` (as `boxShadow` arrays), `backdrop.light/dark` and `chart.light/dark`. |
| `ui/theme/theme.ts` | Builds `lightTheme` and `darkTheme` (`{ mode, colors, glass, shadows, backdrop, chart, typography, radius, spacing, layout, size, blur, opacity }`). Exports `type Theme = typeof lightTheme`, with `darkTheme satisfies Theme`. Exports `solidify(theme)` for Reduce Transparency. Re-exports the static `typography`, `radius`, `spacing`, `layout` and `size` for module-level `StyleSheet.create`. |
| `ui/theme/ThemeContext.tsx` | `ThemeProvider` takes `useColorScheme()`, the override (`'system'` by default, still shown in Settings) and the Reduce Transparency state. It provides `{ theme, isDark, reduceTransparency, override, setOverride }`. |
| `ui/theme/useTheme.ts` | `useContext` over the provider. Keeps the same `{ theme, isDark }` shape so call sites don't change. |
| `ui/theme/fonts.ts` | The Geist font map and a `useAppFonts()` wrapper around `useFonts`. |
| `ui/spacing.ts`, `ui/layout.ts` | During migration they become one-line re-exports of `tokens.spacing` and `tokens.layout`. **They are deleted in step 11** after a codemod updates the import paths. `layout.screenBackground` (hex) and the chart padding presets move into tokens (`chart.padding`). |

### Colour tokens. Light values come from `F_THEME` and web neutrals, dark values from `G_THEME`.
| Token | Light | Dark |
|---|---|---|
| `bg.base` (nav theme, splash, solid fallback) | `#F4F4F5` | `#0C0C0D` |
| `backdrop.gradient` (180°) | `#F7F7F8 → #F2F2F3 (55%) → #EBEBEC` | `#141416 → #0C0C0D (55%) → #09090A` |
| `backdrop.orbs[6]` (pos, size, colour) | exact values from `F_THEME .orb.o1–o6` (whites at .9–.95, greys `rgba(178–200,…,.42–.62)`) | exact values from `G_THEME .orb.o1–o6` |
| `text.hero` | `#0A0A0A` | `#FAFAFA` |
| `text.primary` (ink) | `#171717` | `#FAFAFA` |
| `text.secondary` (`.h`, `.lab`, eyebrow) | `#52525B` | `#B4B4BA` |
| `text.legend` | `#3F3F46` | `#D4D4D8` |
| `text.muted` | `#737373` | `#9A9AA2` |
| `text.onInk` (CTA text) | `#FAFAFA` | `#0A0A0A` |
| `surface.secondary` | `#F5F5F5` | `rgba(255,255,255,.06)` |
| `border.default` / `border.hairline` (row dividers) | `#E5E5E5` / `rgba(0,0,0,.06)` | `rgba(255,255,255,.12)` / `rgba(255,255,255,.08)` |
| `positive.text` / `positive.fill` (gradient) | `#15803D` / `#16A34A→#22C55E` | `#4ADE80` / `#22C55E→#4ADE80` |
| `negative.text` | `#DC2626` | `#F87171` |
| `accent.line` (gradient, **strengthened**) | `#0284C7 → #0369A1` (mockup: `#0EA5E9→#0284C7`) | `#38BDF8 → #0EA5E9` (mockup: `#7DD3FC→#38BDF8`) |
| `accent.strong` (active tab icon and label, chart dots, "53") | `#0369A1` | `#38BDF8` |
| `accent.areaOpacity` / `accent.glowOpacity` | `.22` / `.34` (mockup .18 / .28) | `.32` / `.65` (mockup .26 / .55) |
| `ink.fill` (CTA, slider fill) | `#27272A → #0A0A0A` | `#FFFFFF → #E4E4E7` (CTA), `#D4D4D8 → #FAFAFA` (fill) |
| `track` | `rgba(0,0,0,.08)` | `rgba(255,255,255,.12)` |
| `segments[3]` (proportion bars) | `#27272A`, `#71717A`, `#C4C4C9` | `#D4D4D8`, `#8E8E96`, `#5A5A62` |
| `iconTile.neutral` / `.positive` (bg, fg) | `rgba(0,0,0,.055)` `#27272A` / `rgba(22,163,74,.10)` `#16A34A` | `rgba(255,255,255,.09)` `#E4E4E7` / `rgba(74,222,128,.12)` `#4ADE80` |
| `iconTile.feature` (gradient, fg) | `#3F3F46→#0A0A0A`, `#FFFFFF` | `#FAFAFA→#D4D4D8`, `#0A0A0A` |
| `overlay.scrim` | `rgba(10,10,10,.25)` | `rgba(0,0,0,.6)` |
| `swipe.edit/delete` (bg, pressedBg, icon) | neutral `rgba(0,0,0,.06/.12)`, red `rgba(220,38,38,.10/.20)` | `rgba(255,255,255,.06/.12)`, `rgba(248,113,113,.18/.28)` |
| `chart.grid`, `chart.baseline` (dashed), `chart.tooltip` (bg, fg, border), `chart.markerPill` (bg, fg) | `rgba(0,0,0,.09)`, `#A1A1AA`, `rgba(10,10,10,.90)` `#FFF` –, `rgba(0,0,0,.055)` `#3F3F46` | `rgba(255,255,255,.09)`, `#71717A`, `rgba(255,255,255,.12)` `#FFF` `rgba(255,255,255,.22)`, `rgba(255,255,255,.09)` `#E4E4E7` |

`domain.asset` and `domain.liability` stay as tokens with neutral values: asset uses `text.primary` and liability uses `text.legend`, following the mockup's "You own / You owe". Colour is used only for positive and negative signs. `brand.*` and `whatif.*` are removed.

### Glass and shadow tokens (`glass.<mode>.<variant>`, where variant is `card | pill | tabBar | tabActive | sheet`)
Each variant has `{ fill: [from, to], fillAngle: 165, border, highlight: [sheen gradient stops], blur, boxShadow }`. The values are copied from mono.py:
- **Card, light.** Fill `rgba(255,255,255,.68)→.46`. Border `1px rgba(255,255,255,.85)`. Box shadow is `inset 0 1 0 #FFF`, `inset 0 -1 0 rgba(255,255,255,.55)`, `inset 1 0 0 rgba(255,255,255,.6)`, `0 0 0 .5 rgba(0,0,0,.045)`, `0 1 2 rgba(0,0,0,.05)`, `0 6 14 -6 rgba(0,0,0,.08)` and `0 22 44 -20 rgba(0,0,0,.20)`. The sheen is a 115° gradient from `rgba(255,255,255,.75)` to 0 at 36%. Blur is 22.
- **Card, dark.** Fill `rgba(255,255,255,.10)→.035`. Border `rgba(255,255,255,.12)`. Box shadow is `inset 0 1 0 rgba(255,255,255,.30)` and the other two insets, `0 1 2 rgba(0,0,0,.5)` and `0 22 44 -18 rgba(0,0,0,.85)`. The sheen peaks at `.14`.
- **Pill and back button.** The `.pill` values (light `.85→.6`, dark `.14→.05`). **Tab bar:** the `.tabbar` values, blur 24. **Active tab:** the `.tab.on` values.
- `solidify(theme)` replaces every fill with an opaque `surface.solid` (light `#FFFFFF`, dark `#1C1C1F`), sets blur to 0 and removes the sheen. The backdrop becomes a flat `bg.base`. Components never branch on this. They just read `theme.glass`.

### Radius, spacing and size
- `radius`: `none 0, track 3, small 4, segment 6, medium 10 (inputs), iconTile 13, large 16, card 22, sheet 28, pill 999`. Pill also covers the tab bar, tabs, CTA and chips. `base`, `modal` and `rounded` are removed and their call sites remapped (base→small, modal/rounded→sheet or large). Circles keep their computed `size/2`.
- `spacing` (still the only scale): `zero 0, hair 2, tiny 4, xs 6, sm 8, md 10, base 12, lg 14, xl 16, card 18, section 20, huge 24`. `md`, `lg` and `card` are new so the mockup paddings (18, 14, 10) don't need magic numbers.
- `layout`: `screenPadding 20` (18 + 4 inner from mockup), `cardGap 12`, `sectionGap 20`, `cardPadding spacing.card`, `tileGap 10`, `tabBarInset {side 22, bottom 22}`, `tabBarClearance` (bar height + bottom inset + gap, used by scroll views). The old aliases that are still referenced stay, pointing at scale values. Unreferenced aliases are deleted.
- `size`: `avatar 42, backButton 36, iconTile 36, tabBarHeight 66, tabHeight 54, cta 54, pill 30, sliderThumb 30, sliderTrack 6, barSegment 12, ratioBar 6, legendDot 8, chartDot {r 4.5, halo 10}, chartStroke {line 3, spark 2.5, baseline 2}, icon {tiny 12 … tab 25}`.
- `opacity` (for SVG and fills only, never for pressed states): `chartArea`, `chartGlow`, `markerHalo .18–.22`, `disabled .4`.
- `zIndex`: `tabBar`, `sheet`, `toast`.

### Typography (Geist)
- **Install.** Run `npx expo install @expo-google-fonts/geist expo-blur`. `expo-font` is already present, along with its plugin in `app.json`.
- **Load.** In `App.tsx`, call `useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold })`. Keep the existing `SplashScreen.preventAutoHideAsync()`, return `null` until `fontsLoaded || fontError`, then call `SplashScreen.hideAsync()` in an effect that depends on that flag. If loading fails, fall back to the system font. Don't block forever.
- **Weights are selected with `fontFamily`, not `fontWeight`.** Android ignores `fontWeight` for custom fonts. `fonts = { regular: 'Geist_400Regular', medium: 'Geist_500Medium', semibold: 'Geist_600SemiBold', bold: 'Geist_700Bold' }`. Each type token sets `fontFamily` and also sets the matching `fontWeight` for web. **Weight 500 now exists**, so update the CLAUDE.md rule.
- **Numerals.** Money tokens include `fontVariant: ['tabular-nums']`, matching the mockup's `.num`.
- **Scale** (size / line-height / weight / letter-spacing, from glass.py, mono.py and build.py):
  `display 58/60/bold/-2.8` (hero net worth) · `title 34/40/bold/-1.1` (tab titles, Explore headline) · `greeting 22/28/bold/-0.5` · `lede 19/25/semibold/-0.3` · `valueLarge 32/38/bold/-1.2` · `valueMedium 22/28/bold/-0.6` · `value 20/26/bold/-0.5` · `navTitle 17/22/semibold` · `button 17/22/semibold` · `rowTitle 15/20/semibold` · `rowValue 15/20/semibold` · `label 15/20/semibold` · `body 15/21/regular` · `input 16/22/regular` · `cardLabel 13/18/semibold` · `eyebrow 13/18/semibold/+0.1` · `pill 13/18/semibold` · `bodySmall 13/18/medium` · `legend 13/18/medium` · `caption 12/16/medium` · `tick 11/14/medium` · `tabLabel 11/14/semibold/+0.1`. `groupTitle` becomes 12/16/semibold, uppercase, +0.6.
  The legacy tokens are `header`, `sectionTitle`, `bodyLarge`, `valueSmall`, `valueHero`, `tiny/small/medium/large` and `bodyMedium`. Run `rg "typography\.(name)"` for each. Remap the used ones to the new names in step 9, then delete the legacy keys.
- **Navigation fonts.** `App.tsx` `navigationTheme.fonts` uses `fonts.regular/medium/semibold/bold`. That removes `SYSTEM_FONT`.

### Light and dark
- `app.json`: set `"userInterfaceStyle": "automatic"`. Add `expo-splash-screen` plugin config with a light `backgroundColor #F4F4F5` and `dark.backgroundColor #0C0C0D`. These are config values, exempt from the code greps.
- `ThemeProvider`: `const system = useColorScheme()`, `const mode = override === 'system' ? (system ?? 'light') : override`. The Settings "Appearance" control (System / Light / Dark) is kept and finally works. Its state stays in memory, as it is now.
- **StatusBar.** Render one `<StatusBar style={isDark ? 'light' : 'dark'} />` from `expo-status-bar` in `App.tsx`. Remove the one in `SnapshotScreen`.

### Reduce Transparency and contrast
- **Reduce Transparency.** `ThemeProvider` reads `AccessibilityInfo.isReduceTransparencyEnabled()` on mount and subscribes to `AccessibilityInfo.addEventListener('reduceTransparencyChanged', …)` (iOS only; web and Android resolve `false`). When it's on, it provides `solidify(theme)`. As a result `GlassSurface` skips `BlurView` and the sheen, and `GlassBackdrop` renders a flat colour with no orbs.
- **Contrast checks.** Add `scripts/check-contrast.ts`, run with `npx tsx scripts/check-contrast.ts`. It imports `tokens.ts` and computes WCAG ratios against the **worst-case composite** surface: card fill over the darkest backdrop stop, which is about `#F3F3F4` light and `#161618` dark. Required: body/label text ≥ 4.5 (`text.primary/secondary/legend/muted`, `positive.text`, `negative.text`, `accent.strong`, `text.onInk` on `ink.fill`). Non-text marks ≥ 3 (`accent.line`, `chart.baseline`, segments vs track). If `text.muted #737373` fails over the backdrop (expected to land around 4.4–4.6), use it only on cards, or darken it to `#6B6B70`, and record the decision in THEME.md. `accent.strong #0369A1` is ≈ 5.9 : 1 on white, which passes as text. `#0284C7` is chart-line only, because it is under 4.5.

---

## 2. Component set

New primitives go in `components/glass/`. Existing components are **restyled in place** if they already fill a role. Nothing is duplicated.

| Component (file) | API | Notes / replaces |
|---|---|---|
| `GlassBackdrop` (`glass/GlassBackdrop.tsx`) | `{ children, style? }` | `LinearGradient` (`backdrop.gradient`) plus 6 absolutely positioned orbs. Each orb is a `View` with `radius pill`, blurred: on native one `BlurView` sits over the orb layer, on web `filter: blur(60px)`. **Replaces `SketchBackground`.** |
| `GlassSurface` (`glass/GlassSurface.tsx`, internal) | `{ variant: 'card'\|'pill'\|'tabBar'\|'tabActive'\|'sheet', radius, children, style? }` | Structure: outer `View` (`boxShadow`, radius, **no** overflow clip, so the shadows are visible) → inner `View` (`overflow: hidden`, radius, `borderWidth: StyleSheet.hairlineWidth*2` → token `size.border`) → `BlurView` absoluteFill (`intensity` from `blur.<variant>.native`, `tint` `light`/`dark`) → `LinearGradient` fill → `LinearGradient` sheen → children. **On web**, `BlurView` is replaced by a `View` with `backdropFilter: blur(<blur.web>px) saturate(1.2)` and `WebkitBackdropFilter`, because expo-blur's intensity→px mapping on web is not 1:1. Native `boxShadow` and web CSS shadows both come from the same token array. |
| `GlassCard` (`glass/GlassCard.tsx`) | `{ children, padding?: 'none'\|'compact'\|'regular', onPress?, accessibilityLabel?, style? }` | Pressed state swaps to `glass.card.pressedFill`, never opacity. **Replaces `SketchCard`, `SectionCard`, `cashflow/CashflowCardWrapper`.** |
| `GlassPill` (`glass/GlassPill.tsx`) | `{ label, icon?, tone?: 'neutral'\|'positive'\|'negative'\|'accent', selected?, onPress?, size?: 'sm'\|'md' }` | Covers the delta pill ("▲ £x"), the "3 years sooner" chip, chart marker labels, `ControlBar` chips and the `AssumptionsPill` trigger. |
| `GlassTabBar` (`glass/GlassTabBar.tsx`) | the `BottomTabBarProps` from `@react-navigation/bottom-tabs` | A floating `GlassSurface variant="tabBar"`, inset `layout.tabBarInset`, `radius.pill`. Each tab is `Pressable`. The active tab has a `tabActive` surface, and its icon and label use `accent.strong` (icon stroke 2 vs 1.7 inactive, `text.muted`). It has a top hairline sheen (`LinearGradient` transparent→highlight→transparent) and sets `accessibilityRole="tab"` and `accessibilityState.selected`. Export `useTabBarClearance()` for scroll padding. |
| `GlassSheet` (`glass/GlassSheet.tsx`) | `{ visible, onClose, title?, children, maxHeight? }` | `Modal` with a `overlay.scrim` backdrop and a `GlassSurface variant="sheet"` (top radius `sheet`), plus a grabber. **Replaces the about 13 hand-rolled bottom-sheet modals** in DetailScreenShell, AssumptionsPill, InterpretationCard, ProblemSolverModal, EditableCollection, ScenarioManagement, PensionDetail, ScenarioEditor, ScenarioExplorer, ProjectionResults (×2), BalanceDeepDive (×4), ContributionsDetail and ProfilesManagement. |
| `GlassScreen` (`glass/GlassScreen.tsx`) | `{ header: ReactNode, children, scroll?: boolean (default true), footer?, refreshControl? }` | `SafeAreaView` (top) → `GlassBackdrop` → header → `ScrollView` with `paddingHorizontal layout.screenPadding` and `paddingBottom useTabBarClearance()`. The `footer` slot holds fixed action bars, such as the Explorer CTA. Used by **every** screen. |
| `DetailScreenShell` (existing, kept) | unchanged `{ title, helpContent?, children }` | Rebuilt as `GlassScreen` + `ScreenHeader variant="nav"` + `GlassSheet` for help. |
| `ScreenHeader` (existing, restyled) | `{ variant: 'large'\|'nav', title, eyebrow?, subtitle?, onBack? (defaults to navigation.goBack), rightAccessory? }` | `large` is the tab root: eyebrow + `title`/`greeting` + right accessory (avatar). `nav` is a pushed screen: a glass circular back button (`IconButton variant="glass"`) + `navTitle`. The divider is removed. |
| `IconButton` (existing, restyled) | adds `variant: 'glass'` | A circular glass pill (back button, avatar). |
| `Button` (existing, restyled; this is "GlassButton") | `variant: 'primary'\|'secondary'\|'text'`, `size: 'md'\|'lg'` | `primary` is an ink CTA (`ink.fill` gradient, `text.onInk`, `radius.pill`, `size.cta`, sheen overlay). `secondary` is a `GlassSurface pill`. There is no separate GlassButton. |
| `MoneyText` (`components/MoneyText.tsx`) | `{ value: number, variant: 'hero'\|'large'\|'medium'\|'value'\|'inline', format?: 'full'\|'compact', sign?: 'auto'\|'always'\|'none', tone?: 'neutral'\|'auto'\|'positive'\|'negative', suffix?, style? }` | Formats only through `ui/formatters.ts`. `tone="auto"` gives green for > 0 and red for < 0. The variant maps to `display/valueLarge/valueMedium/value/rowValue`. **Absorbs `CashflowHeroValue` (dead).** |
| `SectionHeader` (existing, restyled) | `{ title, right?: string\|ReactNode, variant?: 'card'\|'group' }` | `card` is the in-card label row (`cardLabel` + muted right text, e.g. "Net worth by age · Age 38 → 90"). `group` is the uppercase structural header between cards. **Absorbs `GroupHeader` (dead).** The SketchCard and palette backgrounds are removed. |
| `ListRow` (rename `PressableRow.tsx` → `components/ListRow.tsx`) | `{ title, subtitle?, value?: ReactNode, valueTone?, leading?: ReactNode, chevron?, onPress?, divider?: boolean }` | `rowTitle`/`caption`/`rowValue`, padding `spacing.md`, divider `border.hairline`. Used by Today legend/income rows, Forecast key moments, Settings, Accounts and ProjectionResults lists. **Delete the dead `list/List.tsx` and `list/Row.tsx`.** `rows/RowVisual` (the editable-list visual) reuses the same typography and divider tokens. `SemanticRow`, `SwipeRowContainer`, `CollectionRowWithActions` and `InlineRowEditor` keep their APIs. |
| `IconTile` (`components/IconTile.tsx`) | `{ icon: IconName, tone: 'neutral'\|'positive'\|'feature' }` | 36×36, `radius.iconTile`. Replaces the `SketchCircle` icon badges and the WhatIf pastel tiles. |
| `StatTile` (`components/StatTile.tsx`) | `{ label, value: ReactNode, note?: string, onPress? }` | A `GlassCard compact` with `cardLabel` + `MoneyText medium` + muted note ("was £1,000"). Used by Explore tiles, `InterpretationCard` KPI tiles and BalanceDeepDive compact values. |
| `ProportionBar` (`components/ProportionBar.tsx`) | `{ segments: {value, tone: 'seg0'\|'seg1'\|'seg2'\|'positive'\|'track'}[], height?: 'bar'\|'ratio' }` + `Legend` `{ items: {label, value, tone, onPress?}[] }` | The Today "Left over" bar and the own/owe ratio bar. |
| `SegmentedControl` (rename `SketchSegmentedControl.tsx`) | existing API | A glass track with a `tabActive` thumb. Used by `ItemEditor`, Settings Appearance and the ProjectionResults Liquid/All toggle. **Removes the `@react-native-segmented-control/segmented-control` dependency.** |
| `CustomSlider` (existing, restyled) | unchanged | `track` + `ink.fill` gradient fill + glass thumb (`LinearGradient #FFF→#E4E4E7` tokens + shadow token). `SketchCircle` and `SketchLine` are removed. |
| `Divider` (existing, restyled) | `{ variant?: 'hairline'\|'section' }` | `hairline` is `border.hairline`. `section` is the `.hr` gradient fade. The `SketchLine` dependency is removed. |
| `Icon` (existing) | adds sizes `tab` and `tile` | **The one icon entry point.** The 8 direct `phosphor-react-native` imports are mapped to Ionicons equivalents and the dependency is removed. Tab icons are `calendar-outline`, `trending-up-outline`, `options-outline` and `settings-outline`, matching the mockup glyphs. |

**Restyled through the primitives, with logic untouched:** `EducationBox`, `InterpretationCard`, `GoalsSection`, `ControlBar`, `AssumptionsPill`, `ProblemSolverModal`, `SavingsEducationOverlay`, `MortgageEducationOverlay`, `ItemEditor`, `EditorActionGroup`, `ItemActiveCheckbox`, `SwipeAction`, `cashflow/CashflowCardStack`, `cashflow/CashflowPrimaryCard`, `cashflow/CashflowSubCard`, `list/GroupedList`, `list/GroupedListSection`, `list/AddEntry` and `rows/*`.

---

## 3. Charts. Recommendation: draw with `react-native-svg` directly and remove Victory.

Victory can't produce the gradient stroke + glow + gradient area + glass tooltip look cleanly. It needs SVG-API style props that bypass the token spreads, and it is the only reason `victory` and `victory-native` (heavy, web/native split) are installed. `react-native-svg` 15.12 is already a dependency and renders the same on iOS and web.

- **`ui/charts/geometry.ts`.** Pure math with no styling: `linearScale`, `niceTicks`, `monotonePath(points)` (Fritsch–Carlson; this matches the mockup's smooth curves and avoids leaning on the transitive `d3-shape`), `areaPath`, `stackSeries`, `nearestIndex`.
- **`components/charts/GlassLineChart.tsx`.**
  - Props: `{ series: { id, points: {x,y}[], kind: 'primary'|'baseline'|'area', stackGroup? }[], width?, height, yTicks?: 'right'|'none', xTicks?, formatY, formatX, markers?: { x, label?, kind: 'accent'|'neutral' }[], refLines?: { x, label }[], selectedX?, onSelectX?, tooltip?: (x) => string, endDot?: boolean }`.
  - Rendering: `Defs` `LinearGradient` stroke (`accent.line`) and vertical area gradient (`accent.line[0]` at `opacity.chartArea` → 0). **Glow without SVG filters** (portable to web and native): two under-strokes of the same path at `chartStroke.line × 3.3` and `× 2` with `opacity.chartGlow × .35/.6`. Then dashed `chart.grid` lines, the dashed `chart.baseline` series, dot markers with a halo, `GlassPill`-styled marker labels and a tooltip bubble (`chart.tooltip`).
  - Scrub: a transparent `PanResponder` overlay calls `onSelectX(nearest x)`. This replaces each screen's existing "transparent gesture overlay" while keeping their `selectedAge` state as it is.
- **`components/charts/Sparkline.tsx`** wraps the same component (no axes, glow, end dot, `chartStroke.spark`).
- **What moves:**
  1. `ProjectionResultsScreen` main net-worth chart. `VictoryLine` per series → `series`. The `VictoryScatter` key moments → `markers`. The selected-age `VictoryLine` → `selectedX`. The depletion warning icon stays as an overlay.
  2. `ScenarioExplorerScreen` mini chart. Baseline → `kind: 'baseline'` (dashed), scenario → `primary`, age cursor → `selectedX`.
  3. `BalanceDeepDiveScreen`: the savings `VictoryStack` of 2 areas and the loan line + stacked principal/interest areas + payoff `VictoryScatter` + cursor. Use `kind: 'area'` with `stackGroup`. The two stacked layers use `segments[0..1]` tokens. `activeHighlight` maps to opacity tokens.
  4. **New:** the Today sparkline and the Forecast hero chart, which is item 1 reused.
- After all three screens are migrated: run `npm uninstall victory victory-native` and remove `layout.chart*` presets (→ `tokens.chart.padding`).

---

## 4. Screen mapping

### Tab bar (`navigation.tsx`)
- `Tab.Navigator`: `tabBar={(p) => <GlassTabBar {...p} />}`, `screenOptions={{ headerShown: false }}`, order **Today · Forecast · Explore · Settings**. The order is unchanged. Labels already match.
- Delete `withEntryPalette`, `withTealPalette` and all `ScreenPaletteProvider` wrappers (palettes are removed). Each stack uses `screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg.base } }}`. Each screen paints its own `GlassBackdrop` through `GlassScreen`, which avoids transparent-screen artefacts during native-stack push animations.
- Native headers stay off app-wide. Every screen renders `ScreenHeader` (`large` for tab roots, `nav` for pushed screens), so headers match in both modes through tokens. `NavigationContainer` theme: `background = bg.base`, `card = bg.base`, `text = text.primary`, `primary = accent.strong`, `border = border.default`, Geist fonts.
- The tab bar stays visible on pushed screens, as in the Explore mockup. Scroll content gets `useTabBarClearance()` bottom padding.

### Tab roots (match the mockups, using real data only)
**Today → `screens/SnapshotScreen.tsx`** (layout rewrite; same selectors)
- **Header.** `ScreenHeader large`: eyebrow = formatted date, title = "Good {morning/afternoon/evening}, {active profile meta.name}". If there is no name, show "Today". Right side: an avatar `IconButton glass` with initials that goes to the Settings tab.
- **Hero.** `SectionHeader`-style label "Net worth" + `MoneyText hero` (`totals.netWorth`). Tapping it opens `NetWorthDetail`.
- **Delta pill.** There is no net-worth history (no transaction tracking), so the mockup's "£3,180 this month" can't be computed. Instead show `GlassPill tone=positive` "▲ {assetContributions + liabilityReduction}/mo building wealth", which is real and observational. *Owner to confirm the copy.*
- **Sparkline.** Baseline projection net worth for the next 10 years, from the existing projection pipeline (read-only), with caption "Next 10 years". Tapping it goes to Forecast.
- **"Left over in {Month}" `GlassCard`.** `SectionHeader card` + right side "of {netIncome} in". `MoneyText large sign=always tone=auto` (scenario-adjusted surplus, as now). `ProportionBar` segments are Expenses / Saving (contributions) / Debt payments / Left over. `Legend` rows link to ExpensesDetail, AssetContributionDetail, LiabilityReductionDetail and MonthlySurplusDetail.
- **"Income" `GlassCard`** of `ListRow`s: Gross income, Pension, Deductions, Net income and Available cash, each going to its existing detail screen. This keeps every entry point the old `CashflowFlowchart` provided.
- **Own/Owe `GlassCard`.** Each half is pressable (AssetsDetail / LiabilitiesDetail), with a `ProportionBar height=ratio`.
- **Forecast teaser `GlassCard`.** `IconTile feature` + "On track to retire at {retirementAge}" / "{nw at retirement} saved · see your forecast" from `interpretProjection`, + chevron. Goes to the Forecast tab.
- Insights become a `caption` list card. "View full report" becomes `Button secondary` → `Report`.

**Forecast → `screens/ProjectionResultsScreen.tsx`** (5,126 lines; restyle only)
- **Step A (pure move, no edits).** Extract the in-file components (`SnapshotComparisonCard`, `DualValueCard`, `BalanceSheetCard`, `KeyDriversCard`, `ReconciliationOverlay`, `AttributionCard`) to `components/forecast/*.tsx` so the restyle diff is reviewable.
- **Top of the screen.** `ScreenHeader large title="Forecast"`, then a `lede` sentence built from the existing `InterpretationCard` headline/subline (bold spans = `text.hero`). Then a chart `GlassCard` with `SectionHeader card "Net worth by age" right="Age {current} → {end}"` and `GlassLineChart` (key moments → markers + `GlassPill` labels, retire ref line, tooltip "{compact} at {age}"). Then a key-moments `GlassCard` of `ListRow` + `IconTile` (Mortgage-free / Retire / Money lasts from `keyMoments`). Then the `AssumptionsPill`, restyled as the centred caption "In today's money · x% growth · …", which opens its `GlassSheet`.
- **Lower sections**, all as `GlassCard` + `SectionHeader`: KPI tiles (→ `StatTile`), Goals, Explain my chart, Scenario impact, Projected cash flow, NW breakdown, Attribution and the dev reconciliation overlay. The age and scenario selector modals become `GlassSheet`. `ControlBar` uses `GlassPill`s.

**Explore → `WhatIfPickerScreen` (root) + `ScenarioExplorerScreen` (the mockup screen)**
- **WhatIfPicker.** `ScreenHeader large "Explore"`. The template cards become `GlassCard` + `IconTile neutral` + chevron. The pastel `colors.whatif` palette is removed. "Coming soon" templates use the `text.muted` + `GlassPill` label.
- **ScenarioExplorer.** `ScreenHeader nav "Explore"` (glass back button), then `eyebrow` (template name) + `title` result headline with the key number in `accent.strong`, then a `GlassPill positive` delta + muted "instead of …". The controls `GlassCard` holds `SectionHeader card` + `MoneyText value`, `CustomSlider`, tick captions, `Divider section`, then `SectionHeader card` with a legend ("━ With change ┅ Now") and `GlassLineChart` (scenario primary + dashed baseline + accent end marker). Then a `StatTile` ×2 grid, then the fixed action bar in the `GlassScreen footer` with `Button primary size=lg` ("Add to my plan" / existing action label). The target picker uses `GlassSheet`.
- **QuestionAnswer, ScenarioManagement, ScenarioEditor and ProblemOptions:** `GlassScreen` + `ScreenHeader nav` + `GlassCard`/`ListRow`/`Button`.

**Settings → `SettingsScreen`.** `ScreenHeader large "Settings"`. Groups use `SectionHeader group` + `GlassCard` of `ListRow`s. Appearance uses `SegmentedControl` (System/Light/Dark). The dev rows (A3Validation, ProjectionRefactorValidation, SnapshotDataSummary) use the same primitives.

### Every other screen (consistency comes from the primitives, not per-screen styling)
| Screens | Treatment |
|---|---|
| `DetailScreenShell` users: AvailableCash, Deductions, MonthlySurplus, NetWorth | Automatic once the shell is rebuilt. Content in `GlassCard`, values in `MoneyText` (full currency). |
| Editable collections: GrossIncome, NetIncome, Expenses, LiabilityReductions, Contributions, Assets, Liabilities, Pension, `EditableCollectionScreen`, `SingleValueDetailScreen`, ProjectionSettings | `GlassScreen` + `ScreenHeader nav`. Each list group is one `GlassCard padding=none` containing `CollectionRowWithActions` rows (hairline dividers). `InlineRowEditor`/`ItemEditor` sit inside the card. Totals use `MoneyText value`. `EducationBox` becomes a `GlassCard compact` with `bodySmall`. |
| LoanDetail, BalanceDeepDive, GoalEditor, Accounts (Report) | Same, plus `StatTile`s and `GlassLineChart` (BalanceDeepDive). Overlays and pickers use `GlassSheet`. |
| Dev screens: A3Validation, ProjectionRefactorValidation, SnapshotDataSummary | `GlassScreen` + `GlassCard`. Low priority, but they must pass the greps. |
| `ProfilesManagementScreen` (not routed) | **Ask the owner.** Either delete it or wire it into Settings. Don't restyle it before that decision. |

Snapshot screens use `formatCurrencyFull`. Forecast, Explore and chart screens use `formatCurrencyCompact`. The CLAUDE.md rule stays.

---

## 5. Implementation steps (each step ends green on `npx tsc --noEmit`)

1. **Dependencies and config.** `npx expo install expo-blur @expo-google-fonts/geist`. `app.json`: `userInterfaceStyle: automatic` and light/dark splash colours. Remove `@react-navigation/stack` (unused).
2. **Tokens.** Create `ui/theme/tokens.ts` and rebuild `theme.ts` (light/dark/`solidify`). Keep the legacy colour keys temporarily, aliased to the new tokens, so the app still compiles. Turn `spacing.ts`/`layout.ts` into re-exports. Write `scripts/check-contrast.ts` and run it.
3. **Provider.** `ThemeContext.tsx` gets `useColorScheme`, the override and Reduce Transparency. `useTheme.ts` reads the context. In `App.tsx`: Geist loading with the splash hold, `StatusBar`, nav theme fonts and colours.
4. **Glass primitives.** `GlassSurface`, `GlassBackdrop`, `GlassCard`, `GlassPill`, `GlassSheet`, `GlassScreen` and `GlassTabBar` (+ `useTabBarClearance`). Wire `GlassTabBar` into `navigation.tsx`. Delete the palette wrappers and providers. Point `useScreenPalette()` at theme tokens temporarily so screens compile.
5. **Restyle the shared components** in place: `ScreenHeader`, `SectionHeader` (absorbs GroupHeader), `Button`, `IconButton`, `Divider`, `CustomSlider`, `SegmentedControl` (renamed), `ListRow` (renamed), `Icon`. Add `MoneyText`, `IconTile`, `StatTile` and `ProportionBar`. Rebuild `DetailScreenShell`.
6. **Charts.** Add `ui/charts/geometry.ts`, `GlassLineChart` and `Sparkline`. Check them in isolation on the Today sparkline first.
7. **Tab roots, in the order of the mockups:** Today (SnapshotScreen), Forecast (step A extraction, then restyle), Explore (WhatIfPicker, ScenarioExplorer), Settings. After each one, take screenshots with `scripts/design-shot.js` in light and dark and compare them side-by-side with the `f_`/`g_` PNGs.
8. **Remaining screens and components**, using the table in §4: modals → `GlassSheet`, `SketchCard`/`SectionCard` → `GlassCard`, palette → tokens, phosphor → `Icon`. Migrate BalanceDeepDive charts.
9. **Typography sweep.** Remap the legacy typography keys and remove all bare `fontSize/fontWeight/lineHeight/letterSpacing`. Remap the `radius` keys.
10. **Delete dead code:**
    - Components: `components/SketchBackground.tsx`, `SketchCard.tsx` (and its `withOpacity`), `SketchCircle.tsx`, `SketchLine.tsx`, `SketchBranch.tsx`, `SketchHighlight.tsx`, `SketchCurvedArrow.tsx`, `SketchArrow.tsx`, `SketchSegmentedControl.tsx` (renamed away), `SectionCard.tsx`, `GroupHeader.tsx`, `RowActionIcon.tsx`, `PressableRow.tsx` (renamed away).
    - Lists and cashflow: `list/List.tsx`, `list/Row.tsx`, `cashflow/CashflowFlowchart.tsx`, `cashflow/CashflowHeroValue.tsx`, `cashflow/CashflowCardWrapper.tsx`.
    - Theme and utilities: `ui/theme/palettes.ts`, `ui/utils/getMutedBorderColor.ts` (and the `ui/utils/` folder).
    - Inside `theme.ts`: `colors.brand.*`, `colors.whatif.*`, `bg.cardGradientTop/Bottom`, the Urban Slate comments, and the legacy aliases from step 2. `layout.screenBackground` goes too.
    - Packages: `npm uninstall victory victory-native @react-native-segmented-control/segmented-control phosphor-react-native`.
    - Docs: move `docs/plans/design-refresh-urban-slate.md` and `docs/plans/ui-update-sketch.md` to `docs/archive/`.
11. **Spacing and layout consolidation.** Run a codemod that changes imports of `ui/spacing` and `ui/layout` to `ui/theme/theme`, then delete both files. Delete unreferenced `layout` aliases.
12. **Docs** (§6), then the verification below.

## Verification checklist
- [ ] `npx tsc --noEmit` passes with 0 errors.
- [ ] `npx expo-doctor` shows no dependency or config failures. Fix version drift with `npx expo install --fix`.
- [ ] `npx expo export -p ios` and `npx expo export -p web` both succeed.
- [ ] **Literal colours** — must return nothing: `rg -n "#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(" screens components navigation.tsx App.tsx ui --glob '!ui/theme/tokens.ts'`
- [ ] **Numeric style literals** — must return nothing: `rg -nP "\b(fontSize|fontWeight|lineHeight|letterSpacing|borderRadius|border\w*Radius|borderWidth|padding\w*|margin\w*|gap|rowGap|columnGap|top|bottom|left|right|width|height|minHeight|maxHeight|opacity|shadow\w*|elevation|zIndex|intensity)\s*[:=]\s*\{?\s*-?\d" screens components navigation.tsx App.tsx`
  - Allowed: `0`, `flex: 1`, and computed geometry such as `size / 2`, chart math in `ui/charts/geometry.ts`, and percentage strings.
- [ ] **No fonts outside the tokens** — must return nothing: `rg -n "fontFamily" screens components`
- [ ] **No leftovers from the old themes** — must return nothing: `rg -n "Sketch|palettes|useScreenPalette|ScreenPalette|victory|phosphor|Urban Slate|whatif|brand\.primary|SegmentedControl from '@react-native" --glob '!docs/archive/**'`
- [ ] **No opacity-based pressed states** — must return nothing: `rg -n "pressed\s*&&\s*\{\s*opacity" screens components`
- [ ] `npx tsx scripts/check-contrast.ts` passes in both modes.
- [ ] Manual check on iOS, light and dark:
  - Toggle the system appearance and the Settings override.
  - Turn on Reduce Transparency (Settings → Accessibility → Display) and confirm surfaces go solid.
  - Turn on Dynamic Type at its largest size and confirm there's no clipping of the hero or tab labels.
  - Confirm the tab bar doesn't cover the last row on any screen.
  - Swipe actions, inline editors, sheets and the chart scrub all still work.
- [ ] Web (`npx expo start --web`): glass blur is visible through `backdrop-filter`, shadows render and Geist loads.
- [ ] Numbers are identical before and after on the Test Profile (Settings → Load Test Profile): net worth, surplus, retirement age and KPI values. This proves there was no logic drift.

---

## 6. Docs to update
- **`CLAUDE.md` UI Rules.**
  - Tokens live only in `ui/theme/tokens.ts` and are read through `useTheme()` or the static re-exports from `ui/theme/theme.ts`.
  - The new component checklist is `GlassScreen`, `ScreenHeader large/nav`, `GlassCard`, `SectionHeader card/group`, `ListRow`, `MoneyText`, `StatTile`, `GlassPill`, `Button`, `GlassSheet` and `GlassLineChart`.
  - Weight 500 now exists, and fonts are selected via `fontFamily` tokens.
  - The radius scale is new and the spacing scale has new steps.
  - Remove the `SketchBackground` note (item 11) and the Victory exception. The SVG chart uses tokens directly.
  - The rule "no hex/rgba/numeric literals outside tokens" comes with the grep commands above.
- **`docs/THEME.md`.** Rewrite it for Mono Glass: the token tables (§1), glass variants, light/dark/solidify, Reduce Transparency, the contrast results and accent decision, and Geist loading.
- **`docs/CODEBASE_MAP.md`.** Update the folder tree (`components/glass`, `components/charts`, `components/forecast`, `ui/charts`; no `ui/utils`, no `list/List`/`Row`), the component primitives table, UI Tokens and Charts (react-native-svg, not Victory).
- **`docs/INVARIANTS.md` / `docs/SYSTEM.md`.** No doctrine changes are expected. Confirm that the Today delta pill and sparkline are labelled as derived/projected and are **not** history, which keeps the "no transaction tracking" scope.

**Open decisions for the owner:** (a) the Today delta pill copy (there is no monthly history); (b) whether to delete or route `ProfilesManagementScreen`; (c) whether to keep the in-app Appearance override (planned: keep, default System).
