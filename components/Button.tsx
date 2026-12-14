import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ui/theme/useTheme';
import GlassSurface from './glass/GlassSurface';

type ButtonVariant = 'primary' | 'secondary' | 'text';
type ButtonSize = 'sm' | 'md' | 'lg';

type Props = {
  variant: ButtonVariant;
  size: ButtonSize;
  disabled?: boolean;
  onPress: () => void;
  children: string; // TEXT ONLY
  style?: StyleProp<ViewStyle>;
};

/**
 * Shared button. `primary` is the ink CTA, `secondary` a glass pill, `text` a
 * bare accent label. Pressed feedback is a fill change, never opacity.
 */
export default function Button({ variant, size, disabled = false, onPress, children, style }: Props) {
  const { theme } = useTheme();
  const height = { sm: theme.size.pill, md: theme.size.ctaCompact, lg: theme.size.cta }[size];
  const type = size === 'sm' ? theme.typography.pill : theme.typography.button;
  const content: ViewStyle = {
    minHeight: height,
    paddingHorizontal: size === 'sm' ? theme.spacing.base : theme.layout.buttonPaddingHorizontal,
    alignItems: 'center',
    justifyContent: 'center',
  };
  const dim = disabled ? { opacity: theme.opacity.disabled } : null;

  const label = (color: string) => (
    <Text style={[type, styles.label, { color }]} numberOfLines={1}>
      {children}
    </Text>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[dim, style]}
    >
      {({ pressed }) => {
        if (variant === 'secondary') {
          return (
            <GlassSurface variant="pill" radius={theme.radius.pill} pressed={pressed} contentStyle={content}>
              {label(theme.colors.text.primary)}
            </GlassSurface>
          );
        }
        if (variant === 'primary') {
          return (
            <View style={{ borderRadius: theme.radius.pill, boxShadow: theme.shadows.cta }}>
              <View style={[styles.clip, content, { borderRadius: theme.radius.pill }]}>
                <LinearGradient
                  colors={pressed ? theme.colors.ink.ctaPressed : theme.colors.ink.cta}
                  style={styles.layer}
                />
                <LinearGradient
                  colors={theme.colors.ink.ctaSheen}
                  locations={[0, 0.5]}
                  style={styles.layer}
                />
                {label(theme.colors.text.onInk)}
              </View>
            </View>
          );
        }
        return (
          <View
            style={[
              content,
              { borderRadius: theme.radius.pill, backgroundColor: pressed ? theme.colors.surface.secondary : 'transparent' },
            ]}
          >
            {label(theme.colors.accent.strong)}
          </View>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  layer: { ...StyleSheet.absoluteFillObject, pointerEvents: 'none' },
  label: { textAlign: 'center' },
});
