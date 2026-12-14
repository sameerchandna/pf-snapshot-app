# Theme System — Mono Glass

Visual design only: nothing here touches finance, projection, scenario or persistence logic.
Design sources: `/workspace/pf-snapshot-design/mockups/f_monoglass_*.png` (light) and `g_monoblackglass_*.png` (dark); CSS in `src/mono.py`. History and rationale: `docs/plans/MONO_GLASS_PLAN.md`. The previous design system is archived in `docs/archive/`.

## One rule

**Every colour, spacing, radius, shadow, blur, opacity, size and type style is defined in `ui/theme/tokens.ts` (light + dark) and nowhere else.** Screens and components consume it:

```ts
const { theme } = useTheme();                  // theme.colors, theme.glass, theme.spacing, theme.typography, …
// module-level StyleSheet.create: import { typography, radius, spacing, layout, size, opacity, zIndex } from '../ui/theme/theme';
```

`bash scripts/check-literals.sh` enforces it (literal colours, numeric style values, `fontWeight`, `fontFamily`, opacity-based pressed states, leftovers of old systems). All sections must print `0`.

## Files

| File | Contents |
|---|---|
| `ui/theme/tokens.ts` | All raw values: `palette`, `fonts`, `typeScale`, `radius`, `spacing`, `size`, `layout`, `blur`, `opacity`, `zIndex`, `chartPadding`, plus per-mode `colors`, `glass`, `shadows`, `backdrop` |
| `ui/theme/theme.ts` | Builds `lightTheme` / `darkTheme` (`Theme` type), `solidify(theme)` for Reduce Transparency, static re-exports |
| `ui/theme/ThemeContext.tsx` | Picks the mode (`useColorScheme()` + Settings override `system` / `light` / `dark`, default `system`) and applies `solidify` when iOS Reduce Transparency is on |
| `ui/theme/useTheme.ts` | `const { theme, isDark } = useTheme()` |
| `ui/theme/fonts.ts` | Geist font map + `useAppFonts()` (App.tsx holds the splash screen until fonts load, falls back to system font on error) |
| `ui/charts/geometry.ts`, `svgFont.ts` | Chart maths (scales, ticks, monotone paths, stacking) and SVG text props from a type token |

## Tokens

- **Colours** (`theme.colors`): `bg.base`, `surface.{solid,secondary,pressed}`, `text.{hero,primary,secondary,legend,muted,disabled,onInk}`, `border.{default,hairline}`, `positive/negative/warning`, `accent.{strong,line,tint,pressed}`, `ink.*` (CTA / slider fill), `track`, `segments[3]`, `iconTile.*`, `swipe.*`, `overlay.scrim`, `chart.*`. Colour carries meaning only for sign (green/red) and the accent; assets/liabilities are neutral.
- **Glass** (`theme.glass.<card|pill|tabBar|tabActive|sheet>`): `fill` gradient, `pressedFill`, `border`, `sheen`, `boxShadow` (multi-layer, inset + spread). `theme.blur.<variant>` has a native `expo-blur` intensity and a web px value (CSS `backdrop-filter`).
- **Typography** (`theme.typography.*`, Geist): `display, title, greeting, lede, valueLarge, valueMedium, value, navTitle, button, rowTitle, rowValue, label, body, input, cardLabel, eyebrow, pill, bodySmall, legend, caption, tick, tabLabel, groupTitle`. Weight is selected by `fontFamily` (`Geist_400…700`) — never override `fontWeight`. Money tokens use tabular numerals.
- **Radius**: `none 0, track 3, small 4, segment 6, medium 10, iconTile 13, large 16, card 22, sheet 28, pill 999`. Circles use computed `size / 2`.
- **Spacing**: `zero, hair 2, tiny 4, xs 6, sm 8, md 10, base 12, lg 14, xl 16, card 18, section 20, huge 24`; `theme.layout` has `screenPadding`, `cardGap`, `sectionGap`, `cardPadding`, `tabBarInset`, input/button paddings.
- **Size / opacity / zIndex**: icon, avatar, tile, field, checkbox, chart (dot, stroke, dash, height, label, tooltip), `hitTarget`, … `opacity.{disabled,subdued,dimmedRow,lockedRow,inactiveRow,dim,areaLayer,glow*}` (SVG / dimming only — **never pressed states**), `zIndex.{content,tabBar,sheet,toast}`.

## Components

All glass components render through `components/glass/GlassSurface` (outer shadow wrapper → clipped inner view → blur → fill gradient → sheen → children), so a surface looks identical everywhere. Screens compose: `GlassScreen`, `GlassCard`, `GlassPill`, `GlassSheet`, `GlassTabBar`, `ScreenHeader`, `SectionHeader`, `ListRow`, `MoneyText`, `StatTile`, `IconTile`, `ProportionBar`, `SegmentedControl`, `GlassField`, `GlassLineChart`. Full table: `docs/CODEBASE_MAP.md`.

## Light / dark / accessibility

- `app.json` has `userInterfaceStyle: automatic` and light/dark splash colours. One `<StatusBar>` in `App.tsx` follows the mode.
- **Reduce Transparency**: `solidify(theme)` replaces every glass fill with an opaque surface, zeroes blur, removes sheen and flattens the backdrop. Components never branch on it.
- **Contrast**: `npx tsx scripts/check-contrast.ts` checks token pairs against the worst-case composite (card over the darkest backdrop stop). Text ≥ 4.5:1, non-text marks ≥ 3:1. Decisions: `text.muted` is `#606066` in light mode (the neutral `#737373` fell under 4.5 on the backdrop); `accent.strong` (`#0369A1` / `#38BDF8`) is used for text, while the lighter `accent.line` gradient is chart strokes only. The tab bar fill is deliberately more opaque than the mockup (`.88/.8` light, `.86/.8` dark) so content scrolling beneath never competes with labels, with or without blur support.
- Pressed states are fill changes (`pressedFill`, `surface.pressed`, `swipe.*.pressedBg`), never opacity.

## Charts

`react-native-svg` only (no Victory). `GlassLineChart` draws a gradient stroke with two under-strokes as glow (no SVG filters, so it is identical on iOS and web), a gradient area, dashed baseline/secondary series, stacked bands, markers with label pills in a dedicated lane above the x-axis (pills that would overlap stack into extra rows; the curve is drawn above the lane, dashed guides run down to each pill) and a scrubbable tooltip kept inside the curve area. `Sparkline` is the same component without axes.

## Re-theming

Edit values in `ui/theme/tokens.ts` only, then run `npx tsc --noEmit`, `bash scripts/check-literals.sh` and `npx tsx scripts/check-contrast.ts`.
