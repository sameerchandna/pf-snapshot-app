/**
 * Mono Glass theme assembly.
 *
 * All raw values live in ./tokens.ts. This file only assembles them into the
 * `Theme` object served by `useTheme()` and re-exports the mode-independent
 * scales for module-level StyleSheets.
 */
import {
  blur,
  blurSaturate,
  layout,
  modes,
  opacity,
  radius,
  size,
  spacing,
  typeScale,
  zIndex,
  chartPadding,
  type Colors,
  type GlassVariant,
  type GlassVariantName,
  type ThemeMode,
} from './tokens';

type BlurName = keyof typeof blur;
type BlurSpec = { native: number; web: number };
type Mode = (typeof modes)[ThemeMode];

export type Theme = {
  mode: ThemeMode;
  /** True when Reduce Transparency is on: glass renders as solid surfaces. */
  solid: boolean;
  colors: Colors;
  glass: Record<GlassVariantName, GlassVariant>;
  shadows: Mode['shadows'];
  backdrop: {
    gradient: readonly [string, string, string];
    stops: readonly [number, number, number];
    orbs: Mode['backdrop']['orbs'];
    orbProfile: Mode['backdrop']['orbProfile'];
    orbSpread: number;
  };
  blur: Record<BlurName, BlurSpec>;
  saturate: number;
  typography: typeof typeScale;
  radius: typeof radius;
  spacing: typeof spacing;
  layout: typeof layout;
  size: typeof size;
  opacity: typeof opacity;
  zIndex: typeof zIndex;
  chartPadding: typeof chartPadding;
};

function buildTheme(mode: ThemeMode): Theme {
  const m = modes[mode];
  return {
    mode,
    solid: false,
    colors: m.colors,
    glass: m.glass,
    shadows: m.shadows,
    backdrop: m.backdrop,
    blur,
    saturate: blurSaturate,
    typography: typeScale,
    radius,
    spacing,
    layout,
    size,
    opacity,
    zIndex,
    chartPadding,
  };
}

export const lightTheme: Theme = buildTheme('light');
export const darkTheme: Theme = buildTheme('dark');

/**
 * Reduce Transparency fallback: every glass fill becomes an opaque surface,
 * blur and sheen are removed, and the backdrop is a flat colour. Components
 * never branch on this — they just read `theme.glass` / `theme.blur`.
 */
export function solidify(theme: Theme): Theme {
  const { solidGlass } = modes[theme.mode];
  const flat = (v: GlassVariant): GlassVariant => ({
    ...v,
    fill: [solidGlass.fill, solidGlass.fill],
    pressedFill: [theme.colors.surface.pressed, theme.colors.surface.pressed],
    border: solidGlass.border,
    sheen: [],
  });
  const glass = Object.fromEntries(
    Object.entries(theme.glass).map(([k, v]) => [k, flat(v)]),
  ) as Theme['glass'];
  const noBlur = Object.fromEntries(
    Object.keys(theme.blur).map((k) => [k, { native: 0, web: 0 }]),
  ) as Theme['blur'];
  const base = theme.colors.bg.base;
  return {
    ...theme,
    solid: true,
    glass,
    blur: noBlur,
    backdrop: { ...theme.backdrop, gradient: [base, base, base], orbs: [] },
  };
}

export type ThemeIconSize = keyof typeof size.icon;

/* Static re-exports for module-level StyleSheet.create (mode-independent scales). */
export const typography = typeScale;
export { radius, spacing, layout, size, opacity, zIndex, chartPadding, blur };
