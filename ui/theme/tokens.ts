/**
 * Mono Glass design tokens — the ONLY place raw style values live.
 *
 * Everything the UI needs (colours, gradients, glass surfaces, shadows, blur,
 * opacity, radius, spacing, sizes, type) is defined here, in light and dark.
 * Screens and components read them through `useTheme()` (or the static
 * re-exports in ./theme.ts for module-level StyleSheets) and never write
 * hex / rgba / numeric style literals themselves.
 *
 * Source of truth: pf-snapshot-design/src/mono.py (F = light, G = dark),
 * neutrals from the web app's shadcn "neutral" ramp.
 */
import type { BoxShadowValue, TextStyle } from 'react-native';

/* ───────────────────────────── primitives ───────────────────────────── */

export const palette = {
  white: '#FFFFFF',
  black: '#000000',
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    900: '#171717',
    950: '#0A0A0A',
  },
  zinc: {
    100: '#F4F4F5',
    200: '#E4E4E7',
    300: '#D4D4D8',
    400: '#A1A1AA',
    500: '#71717A',
    600: '#52525B',
    700: '#3F3F46',
    800: '#27272A',
  },
  sky: { 300: '#7DD3FC', 400: '#38BDF8', 500: '#0EA5E9', 600: '#0284C7', 700: '#0369A1' },
  green: { 400: '#4ADE80', 500: '#22C55E', 600: '#16A34A', 700: '#15803D' },
  red: { 400: '#F87171', 600: '#DC2626' },
  amber: { 400: '#FBBF24', 700: '#B45309' },
} as const;

/* ─────────────────────────────── fonts ──────────────────────────────── */

export const fonts = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  bold: 'Geist_700Bold',
} as const;

/* ───────────────────────────── typography ───────────────────────────── */
/* Weight is selected through fontFamily (Android ignores fontWeight for custom fonts). */

const tabular: NonNullable<TextStyle['fontVariant']> = ['tabular-nums'];

export const typeScale = {
  display: { fontFamily: fonts.bold, fontSize: 58, lineHeight: 60, letterSpacing: -2.8, fontVariant: tabular },
  title: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 40, letterSpacing: -1.1 },
  greeting: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.5 },
  lede: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 25, letterSpacing: -0.3 },
  valueLarge: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 38, letterSpacing: -1.2, fontVariant: tabular },
  valueMedium: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.6, fontVariant: tabular },
  value: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.5, fontVariant: tabular },
  navTitle: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
  button: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  rowValue: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, fontVariant: tabular },
  label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  input: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  cardLabel: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, letterSpacing: 0.1 },
  pill: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  bodySmall: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  legend: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  tick: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, fontVariant: tabular },
  tabLabel: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.1 },
  groupTitle: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase' },
} as const;

/* ─────────────────────── radius / spacing / layout ──────────────────── */

export const radius = {
  none: 0,
  track: 3,
  small: 4,
  segment: 6,
  medium: 10,
  iconTile: 13,
  large: 16,
  card: 22,
  sheet: 28,
  pill: 999,
} as const;

export const spacing = {
  zero: 0,
  hair: 2,
  tiny: 4,
  xs: 6,
  sm: 8,
  md: 10,
  base: 12,
  lg: 14,
  xl: 16,
  card: 18,
  section: 20,
  huge: 24,
} as const;

export const size = {
  border: 1,
  hairline: 0.5,
  avatar: 42,
  backButton: 36,
  iconTile: 36,
  tabBarHeight: 66,
  tabHeight: 54,
  cta: 54,
  ctaCompact: 44,
  pill: 30,
  pillSmall: 24,
  sliderThumb: 30,
  sliderTrack: 6,
  barSegment: 12,
  ratioBar: 6,
  legendDot: 8,
  legendLine: 18,
  field: { narrow: 64, compact: 72, amount: 96 },
  swipeAction: 72,
  checkbox: { box: 24, circle: 22 },
  overlayBodyMaxHeight: 400,
  attributionColumn: { value: 70, delta: 60 },
  sheetGrabber: { width: 40, height: 5 },
  sheetMaxHeightRatio: 0.85,
  tabBarGap: 12,
  hitSlop: 8,
  amountInput: 130,
  chartDot: { radius: 4.5, halo: 10 },
  chartStroke: { line: 3, spark: 2.5, baseline: 2, grid: 1, glowOuter: 10, glowInner: 6 },
  chartDash: { grid: [3, 5], baseline: [6, 6], ref: [3, 4] },
  chartHeight: { hero: 260, explore: 200, spark: 90, deepDive: 240 },
  chartLabel: { height: 24, paddingX: 10, gap: 8, radius: 12 },
  chartTooltip: { height: 30, paddingX: 12, gap: 14, radius: 10 },
  chartTickGap: 6,
  icon: { tiny: 12, small: 14, base: 16, medium: 18, large: 24, tab: 25, tile: 20, xl: 32 },
  iconButton: { sm: 24, md: 28, lg: 32 },
  hitTarget: 44,
} as const;

export const layout = {
  screenPadding: spacing.section,
  screenPaddingTop: spacing.base,
  screenPaddingBottom: spacing.base,
  sectionGap: spacing.section,
  cardGap: spacing.base,
  cardPadding: spacing.card,
  cardPaddingCompact: spacing.lg,
  tileGap: spacing.md,
  tabBarInset: { side: 22, bottom: 22 },
  sectionTitleBottom: spacing.xl,
  rowPaddingHorizontal: spacing.xl,
  rowPaddingVertical: spacing.sm,
  componentGap: spacing.sm,
  componentGapSmall: spacing.xs,
  blockPadding: spacing.base,
  inputPadding: spacing.md,
  inputPaddingHorizontal: spacing.base,
  inputPaddingVertical: spacing.sm,
  inputMarginBottom: spacing.base,
  modalPadding: spacing.xl,
  modalPaddingTop: spacing.lg,
  modalPaddingBottom: spacing.card,
  modalTitleBottom: spacing.md,
  modalListBottom: spacing.base,
  educationBottom: spacing.lg,
  buttonPaddingHorizontal: spacing.section,
  buttonPaddingVertical: spacing.md,
} as const;

export const blur = {
  /** expo-blur `intensity` (0–100) on native, CSS blur() px on web. */
  card: { native: 55, web: 22 },
  pill: { native: 45, web: 18 },
  tabBar: { native: 60, web: 24 },
  tabActive: { native: 0, web: 0 },
  sheet: { native: 80, web: 32 },
  orb: { native: 100, web: 60 },
} as const;

/** CSS `saturate()` applied alongside backdrop blur on web. */
export const blurSaturate = 1.2;

export const opacity = {
  disabled: 0.4,
  subdued: 0.7,
  dimmedRow: 0.45,
  lockedRow: 0.7,
  inactiveRow: 0.5,
  markerHalo: 0.2,
  glowOuter: 0.35,
  glowInner: 0.6,
  dim: 0.35,
  areaLayer: 0.6,
} as const;

export const zIndex = { content: 1, tabBar: 10, sheet: 20, toast: 30 } as const;

/* ───────────────────────── semantic colour maps ─────────────────────── */

type Gradient = readonly [string, string];
type Shadow = BoxShadowValue;

const shadow = (
  offsetX: number,
  offsetY: number,
  blurRadius: number,
  spreadDistance: number,
  color: string,
  inset = false,
): Shadow => ({ offsetX, offsetY, blurRadius, spreadDistance, color, inset });

export type Sheen = { angle: number; from: string; to: string; end: number };

export type GlassVariant = {
  fill: Gradient;
  pressedFill: Gradient;
  angle: number;
  border: string;
  sheen: readonly Sheen[];
  boxShadow: readonly Shadow[];
};

const lightColorsLiteral = {
  bg: { base: '#F4F4F5' },
  surface: { solid: palette.white, secondary: palette.neutral[100], pressed: palette.zinc[200] },
  text: {
    hero: palette.neutral[950],
    primary: palette.neutral[900],
    secondary: palette.zinc[600],
    legend: palette.zinc[700],
    muted: '#606066',
    disabled: palette.zinc[400],
    onInk: palette.neutral[50],
  },
  border: { default: palette.neutral[200], hairline: 'rgba(0,0,0,.06)' },
  positive: {
    text: '#166534',
    fill: [palette.green[600], palette.green[500]] as Gradient,
    bg: 'rgba(22,163,74,.10)',
    border: 'rgba(22,163,74,.28)',
  },
  negative: { text: '#B91C1C', bg: 'rgba(220,38,38,.08)', border: 'rgba(220,38,38,.28)' },
  warning: { text: palette.amber[700], bg: 'rgba(245,158,11,.12)' },
  accent: {
    strong: palette.sky[700],
    pressed: '#075985',
    tint: 'rgba(3,105,161,.10)',
    line: [palette.sky[600], palette.sky[700]] as Gradient,
  },
  ink: {
    cta: [palette.zinc[800], palette.neutral[950]] as Gradient,
    fill: [palette.zinc[800], palette.neutral[950]] as Gradient,
    ctaSheen: ['rgba(255,255,255,.14)', 'rgba(255,255,255,0)'] as Gradient,
    ctaPressed: [palette.neutral[950], palette.neutral[950]] as Gradient,
  },
  thumb: [palette.white, palette.zinc[200]] as Gradient,
  track: 'rgba(0,0,0,.08)',
  divider: ['rgba(0,0,0,0)', 'rgba(0,0,0,.10)', 'rgba(0,0,0,0)'] as readonly [string, string, string],
  highlight: ['rgba(255,255,255,0)', '#FFFFFF', 'rgba(255,255,255,0)'] as readonly [string, string, string],
  segments: [palette.zinc[800], palette.zinc[500], '#C4C4C9'] as readonly [string, string, string],
  domain: { asset: palette.neutral[900], liability: palette.zinc[700] },
  iconTile: {
    neutral: { bg: 'rgba(0,0,0,.055)', fg: palette.zinc[800] },
    positive: { bg: 'rgba(22,163,74,.10)', fg: palette.green[600] },
    feature: { bg: ['#3F3F46', palette.neutral[950]] as Gradient, fg: palette.white },
  },
  overlay: { scrim: 'rgba(10,10,10,.25)' },
  swipe: {
    edit: { bg: 'rgba(0,0,0,.06)', pressedBg: 'rgba(0,0,0,.12)', icon: palette.neutral[900] },
    delete: { bg: 'rgba(220,38,38,.10)', pressedBg: 'rgba(220,38,38,.20)', icon: palette.red[600] },
  },
  chart: {
    grid: 'rgba(0,0,0,.09)',
    baseline: palette.zinc[500],
    label: '#606066',
    tooltip: { bg: 'rgba(10,10,10,.90)', fg: palette.white, border: 'rgba(10,10,10,0)' },
    markerPill: { bg: 'rgba(0,0,0,.055)', fg: palette.zinc[700] },
    marker: palette.zinc[700],
    markerAccent: palette.sky[600],
    dotFill: palette.white,
    areaOpacity: 0.22,
    glowOpacity: 0.34,
  },
};

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends readonly [unknown, unknown]
      ? Gradient
      : T extends readonly [unknown, unknown, unknown]
        ? readonly [string, string, string]
        : { [K in keyof T]: Widen<T[K]> };

export type Colors = Widen<typeof lightColorsLiteral>;
export type GlassVariantName = 'card' | 'pill' | 'tabBar' | 'tabActive' | 'sheet';

const lightColors: Colors = lightColorsLiteral;

const darkColors: Colors = {
  bg: { base: '#0C0C0D' },
  surface: { solid: '#1C1C1F', secondary: 'rgba(255,255,255,.06)', pressed: 'rgba(255,255,255,.12)' },
  text: {
    hero: palette.neutral[50],
    primary: palette.neutral[50],
    secondary: '#CACAD0',
    legend: palette.zinc[300],
    muted: '#B8B8BF',
    disabled: '#5A5A62',
    onInk: palette.neutral[950],
  },
  border: { default: 'rgba(255,255,255,.12)', hairline: 'rgba(255,255,255,.08)' },
  positive: {
    text: palette.green[400],
    fill: [palette.green[500], palette.green[400]],
    bg: 'rgba(74,222,128,.12)',
    border: 'rgba(74,222,128,.30)',
  },
  negative: { text: '#FCA5A5', bg: 'rgba(248,113,113,.12)', border: 'rgba(248,113,113,.32)' },
  warning: { text: palette.amber[400], bg: 'rgba(251,191,36,.14)' },
  accent: {
    strong: palette.sky[300],
    pressed: palette.sky[300],
    tint: 'rgba(56,189,248,.14)',
    line: [palette.sky[400], palette.sky[500]],
  },
  ink: {
    cta: [palette.white, palette.zinc[200]],
    fill: [palette.zinc[300], palette.neutral[50]],
    ctaSheen: ['rgba(255,255,255,.5)', 'rgba(255,255,255,0)'],
    ctaPressed: [palette.zinc[200], palette.zinc[200]],
  },
  thumb: [palette.white, palette.zinc[200]],
  track: 'rgba(255,255,255,.12)',
  divider: ['rgba(255,255,255,0)', 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)'],
  highlight: ['rgba(255,255,255,0)', 'rgba(255,255,255,.45)', 'rgba(255,255,255,0)'],
  segments: [palette.zinc[300], '#8E8E96', '#5A5A62'],
  domain: { asset: palette.neutral[50], liability: palette.zinc[300] },
  iconTile: {
    neutral: { bg: 'rgba(255,255,255,.09)', fg: palette.zinc[200] },
    positive: { bg: 'rgba(74,222,128,.12)', fg: palette.green[400] },
    feature: { bg: [palette.neutral[50], palette.zinc[300]], fg: palette.neutral[950] },
  },
  overlay: { scrim: 'rgba(0,0,0,.6)' },
  swipe: {
    edit: { bg: 'rgba(255,255,255,.06)', pressedBg: 'rgba(255,255,255,.12)', icon: palette.neutral[50] },
    delete: { bg: 'rgba(248,113,113,.18)', pressedBg: 'rgba(248,113,113,.28)', icon: palette.red[400] },
  },
  chart: {
    grid: 'rgba(255,255,255,.09)',
    baseline: palette.zinc[400],
    label: '#B8B8BF',
    tooltip: { bg: 'rgba(255,255,255,.12)', fg: palette.white, border: 'rgba(255,255,255,.22)' },
    markerPill: { bg: 'rgba(255,255,255,.09)', fg: palette.zinc[200] },
    marker: palette.zinc[200],
    markerAccent: palette.sky[300],
    dotFill: '#0C0C0D',
    areaOpacity: 0.32,
    glowOpacity: 0.65,
  },
};

/* ───────────────────────────── glass surfaces ───────────────────────── */

const lightSheen: readonly Sheen[] = [
  { angle: 115, from: 'rgba(255,255,255,.75)', to: 'rgba(255,255,255,0)', end: 0.36 },
  { angle: 180, from: 'rgba(255,255,255,.35)', to: 'rgba(255,255,255,0)', end: 0.45 },
];
const darkSheen: readonly Sheen[] = [
  { angle: 115, from: 'rgba(255,255,255,.14)', to: 'rgba(255,255,255,0)', end: 0.36 },
  { angle: 180, from: 'rgba(255,255,255,.07)', to: 'rgba(255,255,255,0)', end: 0.45 },
];

const lightGlass: Record<GlassVariantName, GlassVariant> = {
  card: {
    fill: ['rgba(255,255,255,.68)', 'rgba(255,255,255,.46)'],
    pressedFill: ['rgba(255,255,255,.85)', 'rgba(255,255,255,.70)'],
    angle: 165,
    border: 'rgba(255,255,255,.85)',
    sheen: lightSheen,
    boxShadow: [
      shadow(0, 1, 0, 0, '#FFFFFF', true),
      shadow(0, -1, 0, 0, 'rgba(255,255,255,.55)', true),
      shadow(1, 0, 0, 0, 'rgba(255,255,255,.6)', true),
      shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.045)'),
      shadow(0, 1, 2, 0, 'rgba(0,0,0,.05)'),
      shadow(0, 6, 14, -6, 'rgba(0,0,0,.08)'),
      shadow(0, 22, 44, -20, 'rgba(0,0,0,.20)'),
    ],
  },
  pill: {
    fill: ['rgba(255,255,255,.85)', 'rgba(255,255,255,.6)'],
    pressedFill: ['rgba(255,255,255,.95)', 'rgba(255,255,255,.8)'],
    angle: 165,
    border: 'rgba(255,255,255,.9)',
    sheen: [],
    boxShadow: [
      shadow(0, 1, 0, 0, '#FFFFFF', true),
      shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.05)'),
      shadow(0, 4, 10, -4, 'rgba(0,0,0,.12)'),
      shadow(0, 10, 22, -12, 'rgba(0,0,0,.18)'),
    ],
  },
  tabBar: {
    fill: ['rgba(255,255,255,.78)', 'rgba(255,255,255,.6)'],
    pressedFill: ['rgba(255,255,255,.78)', 'rgba(255,255,255,.6)'],
    angle: 180,
    border: 'rgba(255,255,255,.9)',
    sheen: [],
    boxShadow: [
      shadow(0, 1, 0, 0, '#FFFFFF', true),
      shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.05)'),
      shadow(0, 10, 24, -10, 'rgba(0,0,0,.18)'),
      shadow(0, 24, 48, -18, 'rgba(0,0,0,.22)'),
    ],
  },
  tabActive: {
    fill: [palette.white, palette.zinc[100]],
    pressedFill: [palette.white, palette.zinc[100]],
    angle: 180,
    border: 'rgba(255,255,255,0)',
    sheen: [],
    boxShadow: [
      shadow(0, 1, 0, 0, '#FFFFFF', true),
      shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.06)'),
      shadow(0, 2, 6, 0, 'rgba(0,0,0,.10)'),
    ],
  },
  sheet: {
    fill: ['rgba(255,255,255,.90)', 'rgba(255,255,255,.80)'],
    pressedFill: ['rgba(255,255,255,.90)', 'rgba(255,255,255,.80)'],
    angle: 180,
    border: 'rgba(255,255,255,.95)',
    sheen: [],
    boxShadow: [shadow(0, 1, 0, 0, '#FFFFFF', true), shadow(0, -10, 40, 0, 'rgba(0,0,0,.12)')],
  },
};

const darkGlass: Record<GlassVariantName, GlassVariant> = {
  card: {
    fill: ['rgba(255,255,255,.10)', 'rgba(255,255,255,.035)'],
    pressedFill: ['rgba(255,255,255,.16)', 'rgba(255,255,255,.08)'],
    angle: 165,
    border: 'rgba(255,255,255,.12)',
    sheen: darkSheen,
    boxShadow: [
      shadow(0, 1, 0, 0, 'rgba(255,255,255,.30)', true),
      shadow(0, -1, 0, 0, 'rgba(255,255,255,.05)', true),
      shadow(1, 0, 0, 0, 'rgba(255,255,255,.08)', true),
      shadow(0, 1, 2, 0, 'rgba(0,0,0,.5)'),
      shadow(0, 22, 44, -18, 'rgba(0,0,0,.85)'),
    ],
  },
  pill: {
    fill: ['rgba(255,255,255,.14)', 'rgba(255,255,255,.05)'],
    pressedFill: ['rgba(255,255,255,.22)', 'rgba(255,255,255,.12)'],
    angle: 165,
    border: 'rgba(255,255,255,.16)',
    sheen: [],
    boxShadow: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.35)', true), shadow(0, 8, 18, -8, 'rgba(0,0,0,.8)')],
  },
  tabBar: {
    fill: ['rgba(255,255,255,.11)', 'rgba(255,255,255,.045)'],
    pressedFill: ['rgba(255,255,255,.11)', 'rgba(255,255,255,.045)'],
    angle: 180,
    border: 'rgba(255,255,255,.14)',
    sheen: [],
    boxShadow: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.32)', true), shadow(0, 18, 40, -12, 'rgba(0,0,0,.9)')],
  },
  tabActive: {
    fill: ['rgba(255,255,255,.18)', 'rgba(255,255,255,.08)'],
    pressedFill: ['rgba(255,255,255,.18)', 'rgba(255,255,255,.08)'],
    angle: 180,
    border: 'rgba(255,255,255,0)',
    sheen: [],
    boxShadow: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.4)', true), shadow(0, 2, 8, 0, 'rgba(0,0,0,.4)')],
  },
  sheet: {
    fill: ['rgba(40,40,44,.92)', 'rgba(28,28,31,.88)'],
    pressedFill: ['rgba(40,40,44,.92)', 'rgba(28,28,31,.88)'],
    angle: 180,
    border: 'rgba(255,255,255,.14)',
    sheen: [],
    boxShadow: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.30)', true), shadow(0, -10, 40, 0, 'rgba(0,0,0,.6)')],
  },
};

/* ───────────────────────── shadows (non-glass) ──────────────────────── */

type ShadowName = 'none' | 'thumb' | 'cta' | 'track' | 'fill' | 'iconTileFeature' | 'chartDot';
export type Shadows = Record<ShadowName, readonly Shadow[]>;

const lightShadows: Shadows = {
  none: [],
  thumb: [
    shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.10)'),
    shadow(0, 2, 6, 0, 'rgba(0,0,0,.18)'),
    shadow(0, 8, 18, -6, 'rgba(0,0,0,.25)'),
    shadow(0, -2, 3, 0, 'rgba(0,0,0,.05)', true),
  ],
  cta: [
    shadow(0, 1, 0, 0, 'rgba(255,255,255,.18)', true),
    shadow(0, 1, 2, 0, 'rgba(0,0,0,.2)'),
    shadow(0, 14, 28, -12, 'rgba(0,0,0,.55)'),
  ],
  track: [shadow(0, 1, 2, 0, 'rgba(0,0,0,.10)', true)],
  fill: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.25)', true)],
  iconTileFeature: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.25)', true), shadow(0, 6, 14, -6, 'rgba(0,0,0,.5)')],
  chartDot: [shadow(0, 1, 3, 0, 'rgba(0,0,0,.25)')],
};

const darkShadows: Shadows = {
  none: [],
  thumb: [
    shadow(0, 0, 0, 0.5, 'rgba(0,0,0,.10)'),
    shadow(0, 2, 6, 0, 'rgba(0,0,0,.5)'),
    shadow(0, 8, 18, -6, 'rgba(0,0,0,.6)'),
    shadow(0, -2, 3, 0, 'rgba(0,0,0,.05)', true),
  ],
  cta: [shadow(0, 1, 0, 0, '#FFFFFF', true), shadow(0, 14, 30, -12, 'rgba(255,255,255,.25)')],
  track: [shadow(0, 1, 2, 0, 'rgba(0,0,0,.30)', true)],
  fill: [shadow(0, 1, 0, 0, 'rgba(255,255,255,.6)', true)],
  iconTileFeature: [shadow(0, 1, 0, 0, '#FFFFFF', true), shadow(0, 6, 14, -6, 'rgba(0,0,0,.6)')],
  chartDot: [shadow(0, 1, 3, 0, 'rgba(0,0,0,.5)')],
};

/* ───────────────────────────── backdrop ─────────────────────────────── */

export type Orb = { left?: number; right?: number; top: number; size: number; color: string };

/**
 * Orbs are drawn as radial gradients (portable to web + native, no blur pass).
 * `orbProfile` approximates the mockup's 60px gaussian blur on a disc as
 * [offset, opacity] stops; `orbSpread` scales the drawn box past the disc edge
 * so the soft falloff isn't clipped.
 */
const orbShape = {
  orbProfile: [
    [0, 1],
    [0.4, 0.97],
    [0.6, 0.5],
    [0.8, 0.16],
    [1, 0],
  ] as readonly (readonly [number, number])[],
  orbSpread: 1.67,
};

const lightBackdrop = {
  gradient: ['#F7F7F8', '#F2F2F3', '#EBEBEC'] as readonly [string, string, string],
  stops: [0, 0.55, 1] as readonly [number, number, number],
  orbs: [
    { left: -110, top: -90, size: 360, color: 'rgba(255,255,255,.95)' },
    { right: -140, top: 60, size: 360, color: 'rgba(186,188,195,.62)' },
    { left: 110, top: 300, size: 320, color: 'rgba(255,255,255,.9)' },
    { left: -150, top: 470, size: 380, color: 'rgba(178,181,189,.60)' },
    { right: -140, top: 590, size: 380, color: 'rgba(255,255,255,.95)' },
    { left: 80, top: 770, size: 280, color: 'rgba(200,202,208,.42)' },
  ] as readonly Orb[],
  ...orbShape,
};

const darkBackdrop: typeof lightBackdrop = {
  ...orbShape,
  gradient: ['#141416', '#0C0C0D', '#09090A'],
  stops: [0, 0.55, 1],
  orbs: [
    { left: -110, top: -90, size: 360, color: 'rgba(120,122,130,.30)' },
    { right: -140, top: 60, size: 360, color: 'rgba(82,84,92,.38)' },
    { left: 110, top: 300, size: 320, color: 'rgba(150,152,160,.16)' },
    { left: -150, top: 470, size: 380, color: 'rgba(96,98,106,.34)' },
    { right: -140, top: 590, size: 380, color: 'rgba(130,132,140,.22)' },
    { left: 80, top: 770, size: 280, color: 'rgba(90,92,100,.28)' },
  ],
};

/* ───────────────────────────── chart geometry ───────────────────────── */

export const chartPadding = {
  hero: { top: 12, right: 48, bottom: 30, left: 12 },
  explore: { top: 12, right: 12, bottom: 28, left: 12 },
  spark: { top: 8, right: 10, bottom: 4, left: 4 },
  deepDive: { top: 16, right: 48, bottom: 30, left: 12 },
} as const;

/* ─────────────────────────────── modes ──────────────────────────────── */

export const modes = {
  light: {
    colors: lightColors,
    glass: lightGlass,
    shadows: lightShadows,
    backdrop: lightBackdrop,
    solidGlass: { fill: palette.white, border: palette.neutral[200] },
  },
  dark: {
    colors: darkColors,
    glass: darkGlass,
    shadows: darkShadows,
    backdrop: darkBackdrop,
    solidGlass: { fill: '#1C1C1F', border: 'rgba(255,255,255,.12)' },
  },
} as const;

export type ThemeMode = keyof typeof modes;


