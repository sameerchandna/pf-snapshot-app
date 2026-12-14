import {
  useFonts,
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
} from '@expo-google-fonts/geist';

/** Loads the Geist weights named in tokens.fonts. `ready` is true once loaded OR failed (system-font fallback). */
export function useAppFonts(): { ready: boolean } {
  const [loaded, error] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
  });
  return { ready: loaded || error !== null };
}
