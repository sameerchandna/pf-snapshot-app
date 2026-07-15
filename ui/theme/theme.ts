/**
 * Central theme system for UI styling.
 *
 * This file defines light and dark theme tokens for colors, typography, radius, and shadows.
 *
 * Design language: "Urban Slate" — clean, modern, professional.
 * Palette source colours:
 *   #E9E6E7 light grey (surfaces) · #5E5653 dark warm grey (text)
 *   #6B7C98 slate blue (primary accent) · #7B7F8A grey slate (secondary text)
 *   #AB978C warm taupe (secondary accent)
 *
 * To re-theme the app, edit the colour values here and in ui/theme/palettes.ts only —
 * no screen or component hardcodes colours.
 */

// System-font professional type scale — weights 400 / 600 / 700 only.
const urbanTypography = {
  // 4-size core scale (kept from the previous system for compatibility)
  tiny:   { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  small:  { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  medium: { fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  large:  { fontSize: 24, fontWeight: '700' as const, lineHeight: 30 },

  // Semantic tokens
  caption:      { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  bodySmall:    { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label:        { fontSize: 13, fontWeight: '600' as const, lineHeight: 18 },
  groupTitle:   { fontSize: 12, fontWeight: '600' as const, lineHeight: 16, letterSpacing: 0.6 },
  body:         { fontSize: 15, fontWeight: '400' as const, lineHeight: 20 },
  bodyMedium:   { fontSize: 15, fontWeight: '400' as const, lineHeight: 20 },
  bodyLarge:    { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  input:        { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  button:       { fontSize: 15, fontWeight: '600' as const, lineHeight: 20 },
  header:       { fontSize: 20, fontWeight: '700' as const, lineHeight: 25, letterSpacing: -0.3 },
  sectionTitle: { fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  value:        { fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  valueSmall:   { fontSize: 15, fontWeight: '600' as const, lineHeight: 20 },
  valueLarge:   { fontSize: 22, fontWeight: '700' as const, lineHeight: 28, letterSpacing: -0.3 },
  valueHero:    { fontSize: 30, fontWeight: '700' as const, lineHeight: 36, letterSpacing: -0.5 },
} as const;

const urbanShadows = {
  none: {},
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
} as const;

export const lightTheme = {
  colors: {
    brand: {
      primary: '#6B7C98',        // Urban Slate blue
      primaryPressed: '#566882', // Darker slate for pressed/active states
      tint: '#EBEEF3',           // Slate tint for active states and highlights
      onPrimary: '#ffffff',      // Content colour on top of brand.primary surfaces
    },
    text: {
      primary: '#2E2A28',
      secondary: '#5E5653',
      tertiary: '#46403D',
      subtle: '#7B7F8A',
      muted: '#9A9491',
      disabled: '#BDB8B5',
    },
    bg: {
      app: '#F2F0F1',            // Lightened #E9E6E7 — flat app background
      card: '#ffffff',
      subtle: '#F7F5F6',
      input: '#FAF9F9',          // Interactive input surface — subtly warmer than card
      cardGradientTop: '#ffffff',
      cardGradientBottom: '#F9F8F8',
      subtlePressed: '#E9E6E7',  // Pressed state for subtle/secondary interactive surfaces
    },
    border: {
      default: '#DCD8D9',
      subtle: '#E9E6E7',
      muted: 'rgba(123, 127, 138, 0.16)', // Very subtle border for reduced visual noise
      separator: 'rgba(94, 86, 83, 0.22)', // Separator colour for grouped lists
    },
    semantic: {
      error: '#B04A4A',
      errorText: '#8A3B3B',
      errorBg: '#F7EDED',
      errorBorder: '#E7D2D2',
      warning: '#B08447',
      warningBg: '#F6F0E4',
      warningText: '#6E5426',
      success: '#5F8A6E',
      successText: '#43705A',
      successBg: '#EDF3EF',
      successBorder: '#D3E1D8',
      info: '#6B7C98',     // Slate blue for informational content
      infoText: '#6B7C98', // Slate blue for informational text (scenario deltas, muted values)
    },
    domain: {
      asset: '#5F8A6E',     // Muted green, harmonised with Urban Slate
      liability: '#B06A62', // Muted terracotta red
    },
    chart: {
      netWorthFill: '#7B7F8A', // Grey slate
      markerLine: '#9A9DA6',   // Muted grey slate for age reference line
    },
    overlay: {
      scrim25: 'rgba(46,42,40,0.25)',
      scrim40: 'rgba(46,42,40,0.4)',
      scrim50: 'rgba(46,42,40,0.5)',
      heroNumberGlow: 'rgba(107, 124, 152, 0.14)', // brand.primary at 14% for subtle glow
    },
    shadow: {
      color: '#000', // Canonical shadow colour — use instead of hardcoding '#000'
    },
    actions: {
      edit: {
        bg: 'rgba(94,86,83,0.06)',
        bgPressed: 'rgba(94,86,83,0.12)', // 2× alpha for pressed feedback
        icon: '#2E2A28', // Matches text.primary
      },
      delete: {
        bg: 'rgba(176,74,74,0.10)',
        bgPressed: 'rgba(176,74,74,0.20)', // +0.1 alpha for pressed feedback
        icon: '#B04A4A',
      },
    },
    whatif: {
      sage:       { cardBg: '#ECEFEA', cardBgPressed: '#DFE5DB', iconBg: '#D8DFD2', title: '#44523F', body: '#6C7A66' },
      teal:       { cardBg: '#E9EFEF', cardBgPressed: '#DBE6E6', iconBg: '#D1DEDE', title: '#3D5252', body: '#657878' },
      rose:       { cardBg: '#F1ECEC', cardBgPressed: '#E8DEDE', iconBg: '#E0D3D3', title: '#5A4444', body: '#7E6666' },
      amber:      { cardBg: '#F2EFE9', cardBgPressed: '#EAE3D7', iconBg: '#E2D9C8', title: '#5C4F35', body: '#7F7155' },
      periwinkle: { cardBg: '#EBEEF3', cardBgPressed: '#DEE3EB', iconBg: '#D3DAE6', title: '#3E4C63', body: '#66748C' },
      lavender:   { cardBg: '#EEECF2', cardBgPressed: '#E2DFEA', iconBg: '#D8D4E3', title: '#4A4260', body: '#6F6788' },
      mint:       { cardBg: '#EAF0ED', cardBgPressed: '#DCE7E1', iconBg: '#D0DED6', title: '#3F5449', body: '#66786E' },
      grey:       { cardBg: '#EFEEEF', cardBgPressed: '#E4E2E3', iconBg: '#DDDBDC', title: '#8E8A8B', body: '#A5A1A2' },
    },
  },
  typography: urbanTypography,
  radius: {
    none: 0,
    small: 4,
    base: 6,
    medium: 8,
    card: 10,
    large: 12,
    modal: 14,
    rounded: 16,
    pill: 24,
  },
  shadows: urbanShadows,
} as const;

export const darkTheme = {
  colors: {
    brand: {
      primary: '#8FA3C2',        // Lighter slate blue for dark mode visibility
      primaryPressed: '#A2B3CE', // Pressing lightens in dark mode
      tint: '#2A3547',           // Dark slate tint for active states
      onPrimary: '#1A1B1E',      // Dark content on light-slate primary surfaces
    },
    text: {
      primary: '#F0EEEC',
      secondary: '#B8B2AE',
      tertiary: '#D0CBC7',
      subtle: '#8D919B',
      muted: '#75716E',
      disabled: '#5B5754',
    },
    bg: {
      app: '#1A1B1E',
      card: '#242629',
      subtle: '#2E3033',
      input: '#1F2023',
      cardGradientTop: '#26282B',
      cardGradientBottom: '#222427',
      subtlePressed: '#383A3E',
    },
    border: {
      default: '#3B3D42',
      subtle: '#313337',
      muted: 'rgba(141, 145, 155, 0.18)',
      separator: 'rgba(240, 238, 236, 0.14)',
    },
    semantic: {
      error: '#C97C74',
      errorText: '#E8BCB6',
      errorBg: '#362524',
      errorBorder: '#4E3432',
      warning: '#C9A063',
      warningBg: '#35301F',
      warningText: '#E3C588',
      success: '#7BA98C',
      successText: '#9CC4AB',
      successBg: '#24322A',
      successBorder: '#35473C',
      info: '#8FA3C2',
      infoText: '#8FA3C2',
    },
    domain: {
      asset: '#7BA98C',
      liability: '#C98A80',
    },
    chart: {
      netWorthFill: '#8D919B',
      markerLine: '#75716E',
    },
    overlay: {
      scrim25: 'rgba(0,0,0,0.5)',
      scrim40: 'rgba(0,0,0,0.6)',
      scrim50: 'rgba(0,0,0,0.75)',
      heroNumberGlow: 'rgba(143, 163, 194, 0.18)',
    },
    shadow: {
      color: '#000',
    },
    actions: {
      edit: {
        bg: 'rgba(255,255,255,0.06)',
        bgPressed: 'rgba(255,255,255,0.12)',
        icon: '#F0EEEC',
      },
      delete: {
        bg: 'rgba(201,124,116,0.18)',
        bgPressed: 'rgba(201,124,116,0.28)',
        icon: '#C97C74',
      },
    },
    whatif: {
      sage:       { cardBg: '#23271F', cardBgPressed: '#2D3327', iconBg: '#37402F', title: '#A9BC9D', body: '#7E9071' },
      teal:       { cardBg: '#1F2727', cardBgPressed: '#283333', iconBg: '#304040', title: '#9BBCBC', body: '#6F8F8F' },
      rose:       { cardBg: '#2A2222', cardBgPressed: '#362B2B', iconBg: '#423434', title: '#C7A3A3', body: '#977676' },
      amber:      { cardBg: '#2A2620', cardBgPressed: '#363129', iconBg: '#423B30', title: '#C5B08A', body: '#95805E' },
      periwinkle: { cardBg: '#22262D', cardBgPressed: '#2B313A', iconBg: '#343C48', title: '#A3B2CB', body: '#75849D' },
      lavender:   { cardBg: '#26232D', cardBgPressed: '#302C3A', iconBg: '#3B3648', title: '#B0A6C7', body: '#807696' },
      mint:       { cardBg: '#202822', cardBgPressed: '#29332C', iconBg: '#324036', title: '#9DBFA9', body: '#6F8F7C' },
      grey:       { cardBg: '#242629', cardBgPressed: '#2D2F33', iconBg: '#37393E', title: '#8E8A8B', body: '#6D6A6B' },
    },
  },
  typography: urbanTypography,
  radius: {
    none: 0,
    small: 4,
    base: 6,
    medium: 8,
    card: 10,
    large: 12,
    modal: 14,
    rounded: 16,
    pill: 24,
  },
  shadows: urbanShadows,
} as const;

// Theme type that accepts both light and dark themes
export type Theme = typeof lightTheme | typeof darkTheme;

/**
 * Standalone radius tokens — same values as theme.radius, exported separately
 * so static StyleSheets (outside components) can use them without needing useTheme().
 * Radius does not differ between light and dark themes.
 */
export const radius = {
  none: 0,
  small: 4,
  base: 6,
  medium: 8,
  card: 10,   // Standard card/section corner radius
  large: 12,
  modal: 14,  // Modal sheet top corner radius
  rounded: 16, // Rounded cards and bottom sheet corners
  pill: 24,
} as const;

/**
 * Standalone typography tokens — same values as theme.typography, exported separately
 * so static StyleSheets (outside components) can use them without needing useTheme().
 */
export const typography = urbanTypography;
