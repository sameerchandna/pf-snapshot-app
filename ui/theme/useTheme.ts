/**
 * Theme hook — always returns the light Urban Slate theme.
 * Dark palette tokens exist, but dark mode is not wired up yet.
 */

import { lightTheme, type Theme } from './theme';

export function useTheme(): { theme: Theme; isDark: boolean } {
  return { theme: lightTheme, isDark: false };
}
