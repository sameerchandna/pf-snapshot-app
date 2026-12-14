/**
 * Theme provider.
 *
 * Resolves the active Mono Glass theme from the OS colour scheme, the in-app
 * Appearance override (System / Light / Dark, in-memory only) and the
 * Reduce Transparency accessibility setting (which swaps glass for solid
 * surfaces via `solidify`).
 */
import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, useColorScheme } from 'react-native';
import { darkTheme, lightTheme, solidify, type Theme } from './theme';

export type ThemeOverride = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  reduceTransparency: boolean;
  override: ThemeOverride;
  setOverride: (override: ThemeOverride) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/** Subscribes to the platform's "reduce transparency" preference. */
function useReduceTransparency(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      let mounted = true;
      AccessibilityInfo.isReduceTransparencyEnabled().then((v) => mounted && setEnabled(v));
      const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setEnabled);
      return () => {
        mounted = false;
        sub.remove();
      };
    }
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      const query = window.matchMedia('(prefers-reduced-transparency: reduce)');
      const update = () => setEnabled(query.matches);
      update();
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  return enabled;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [override, setOverride] = useState<ThemeOverride>('system');
  const reduceTransparency = useReduceTransparency();

  const value = useMemo<ThemeContextValue>(() => {
    const mode = override === 'system' ? (system ?? 'light') : override;
    const base = mode === 'dark' ? darkTheme : lightTheme;
    return {
      theme: reduceTransparency ? solidify(base) : base,
      isDark: mode === 'dark',
      reduceTransparency,
      override,
      setOverride,
    };
  }, [system, override, reduceTransparency]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}
