/**
 * Theme hook — returns the active Mono Glass theme (light/dark, solidified
 * when Reduce Transparency is on). Every component reads style values here.
 */
import { useThemeContext } from './ThemeContext';
import type { Theme } from './theme';

export function useTheme(): { theme: Theme; isDark: boolean } {
  const { theme, isDark } = useThemeContext();
  return { theme, isDark };
}
