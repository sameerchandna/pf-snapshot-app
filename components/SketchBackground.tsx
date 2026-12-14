import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';

type Props = {
  /** Kept for API compatibility with the previous hatched background — no longer rendered. */
  color?: string;
  children: React.ReactNode;
  style?: ViewStyle;
};

/**
 * Screen background — flat, clean app surface (Urban Slate).
 * Previously rendered a hand-drawn hatched texture; now a solid theme background.
 */
export default function SketchBackground({ children, style }: Props) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg.base }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
