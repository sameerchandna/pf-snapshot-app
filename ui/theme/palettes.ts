import React, { createContext, useContext } from 'react';

export type ScreenPalette = {
  bg: string;
  accent: string;
  sectionHeaderBg: string;
  cardBg: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
};

/**
 * Per-tab screen palettes — Urban Slate family.
 *
 * All tabs share the same flat neutral background and card treatment; per-tab
 * identity comes from a muted accent drawn from the Urban Slate palette:
 *   snapshot → slate blue · projection → warm taupe · entry → dark warm grey
 *   whatIf → deep slate · settings → grey slate · teal → muted green-slate
 *
 * To re-theme the app, edit these values and ui/theme/theme.ts only.
 */
export const palettes = {
  snapshot:   { bg: '#F2F0F1', accent: '#6B7C98', sectionHeaderBg: '#EBEEF3', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
  projection: { bg: '#F2F0F1', accent: '#AB978C', sectionHeaderBg: '#F1ECE8', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
  entry:      { bg: '#F2F0F1', accent: '#5E5653', sectionHeaderBg: '#ECE9E8', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
  whatIf:     { bg: '#F2F0F1', accent: '#566882', sectionHeaderBg: '#E7EBF1', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
  settings:   { bg: '#F2F0F1', accent: '#7B7F8A', sectionHeaderBg: '#ECEBED', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
  teal:       { bg: '#F2F0F1', accent: '#5F8A6E', sectionHeaderBg: '#EDF3EF', cardBg: '#ffffff', cardBorder: '#DCD8D9', text: '#2E2A28', textSecondary: '#7B7F8A' },
} as const;

const ScreenPaletteContext = createContext<ScreenPalette>(palettes.snapshot);

export const ScreenPaletteProvider = ScreenPaletteContext.Provider;

export function useScreenPalette(): ScreenPalette {
  return useContext(ScreenPaletteContext);
}
