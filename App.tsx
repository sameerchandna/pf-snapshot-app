import React, { useEffect } from 'react';
import { View, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import AppNavigator from './navigation';
import { SnapshotProvider } from './context/SnapshotContext';
import { ThemeProvider } from './ui/theme/ThemeContext';
import { useTheme } from './ui/theme/useTheme';

SplashScreen.preventAutoHideAsync();

// System font family per platform — matches ui/theme/theme.ts typography, which
// omits fontFamily so it falls through to React Native's platform default
// (San Francisco on iOS, Roboto on Android). Named here only for the
// navigation library's font contract.
const SYSTEM_FONT = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });

function AppContent() {
  const { theme, isDark } = useTheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  const navigationTheme = {
    dark: isDark,
    colors: {
      primary: theme.colors.brand.primary,
      background: theme.colors.bg.app,
      card: theme.colors.bg.card,
      text: theme.colors.text.primary,
      border: theme.colors.border.default,
      notification: theme.colors.brand.primary,
    },
    fonts: {
      regular: {
        fontFamily: SYSTEM_FONT,
        fontWeight: '400' as const,
      },
      medium: {
        fontFamily: SYSTEM_FONT,
        fontWeight: '600' as const,
      },
      bold: {
        fontFamily: SYSTEM_FONT,
        fontWeight: '700' as const,
      },
      heavy: {
        fontFamily: SYSTEM_FONT,
        fontWeight: '700' as const,
      },
    },
  };

  return (
    <View style={{ flex: 1 }}>
      <SnapshotProvider>
        <NavigationContainer theme={navigationTheme}>
          <AppNavigator />
        </NavigationContainer>
      </SnapshotProvider>
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
