import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import AppNavigator from './navigation';
import AppErrorBoundary from './components/AppErrorBoundary';
import { SnapshotProvider } from './context/SnapshotContext';
import { ThemeProvider } from './ui/theme/ThemeContext';
import { useTheme } from './ui/theme/useTheme';
import { useAppFonts } from './ui/theme/fonts';
import { fonts } from './ui/theme/tokens';

SplashScreen.preventAutoHideAsync();

// Custom font families encode their own weight, so fontWeight stays 'normal'.
const navFont = (fontFamily: string) => ({ fontFamily, fontWeight: 'normal' as const });

function AppContent() {
  const { theme, isDark } = useTheme();

  const navigationTheme = {
    dark: isDark,
    colors: {
      primary: theme.colors.accent.strong,
      background: theme.colors.bg.base,
      card: theme.colors.bg.base,
      text: theme.colors.text.primary,
      border: theme.colors.border.default,
      notification: theme.colors.accent.strong,
    },
    fonts: {
      regular: navFont(fonts.regular),
      medium: navFont(fonts.medium),
      bold: navFont(fonts.semibold),
      heavy: navFont(fonts.bold),
    },
  };

  return (
    <View style={styles.fill}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SnapshotProvider>
        <NavigationContainer theme={navigationTheme}>
          <AppNavigator />
        </NavigationContainer>
      </SnapshotProvider>
    </View>
  );
}

export default function App() {
  const { ready } = useAppFonts();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.fill}>
      <ThemeProvider>
        <AppErrorBoundary>
          <AppContent />
        </AppErrorBoundary>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
