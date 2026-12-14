import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import GlassSurface from './GlassSurface';

type Padding = 'none' | 'compact' | 'regular';

type Props = {
  children: React.ReactNode;
  padding?: Padding;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Glass card — the container for every grouped block of content.
 * Pressed state swaps the fill (never opacity).
 */
export default function GlassCard({ children, padding = 'regular', onPress, accessibilityLabel, style }: Props) {
  const { theme } = useTheme();
  const paddingValue = {
    none: theme.spacing.zero,
    compact: theme.layout.cardPaddingCompact,
    regular: theme.layout.cardPadding,
  }[padding];

  if (!onPress) {
    return (
      <GlassSurface variant="card" radius={theme.radius.card} style={style} contentStyle={{ padding: paddingValue }}>
        {children}
      </GlassSurface>
    );
  }

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={style}>
      {({ pressed }) => (
        <GlassSurface
          variant="card"
          radius={theme.radius.card}
          pressed={pressed}
          contentStyle={{ padding: paddingValue }}
        >
          {children}
        </GlassSurface>
      )}
    </Pressable>
  );
}
