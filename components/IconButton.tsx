import React from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import Icon, { type IconName, type IconSize } from './Icon';
import GlassSurface from './glass/GlassSurface';

type IconButtonSize = 'sm' | 'md' | 'lg';
type IconButtonVariant = 'default' | 'primary' | 'neutral' | 'success' | 'destructive' | 'glass';
type IconButtonShape = 'circular' | 'rounded';

type Props = {
  /** Glyph. Optional for `glass` buttons that show a text `label` (e.g. avatar initials). */
  icon?: IconName;
  label?: string;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
  shape?: IconButtonShape;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  pressedBackgroundColor?: string;
  backgroundColor?: string;
};

const ICON_SIZE: Record<IconButtonSize, IconSize> = { sm: 'tiny', md: 'small', lg: 'base' };

/**
 * Icon surface with a 44pt hit target. `glass` renders a circular glass pill
 * (back button, profile avatar); other variants are flat tinted glyphs.
 */
export default function IconButton({
  icon,
  label,
  size = 'md',
  variant = 'default',
  shape = 'circular',
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  pressedBackgroundColor,
  backgroundColor,
}: Props) {
  const { theme } = useTheme();
  const circle = theme.size.iconButton[size];

  const iconColor = (() => {
    if (disabled) return theme.colors.text.disabled;
    switch (variant) {
      case 'primary':
        return theme.colors.accent.strong;
      case 'success':
        return theme.colors.positive.text;
      case 'destructive':
        return theme.colors.negative.text;
      case 'glass':
        return theme.colors.text.primary;
      default:
        return theme.colors.text.secondary;
    }
  })();

  const hit = { minWidth: theme.size.hitTarget, minHeight: theme.size.hitTarget, alignItems: 'center', justifyContent: 'center' } as const;

  if (variant === 'glass') {
    const diameter = label ? theme.size.avatar : theme.size.backButton;
    return (
      <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={[hit, style]}>
        {({ pressed }) => (
          <GlassSurface
            variant="pill"
            radius={theme.radius.pill}
            pressed={pressed}
            contentStyle={{ width: diameter, height: diameter, alignItems: 'center', justifyContent: 'center' }}
          >
            {label ? (
              <Text style={[theme.typography.rowTitle, { color: iconColor }]}>{label}</Text>
            ) : (
              icon && <Icon name={icon} size="large" color={iconColor} />
            )}
          </GlassSurface>
        )}
      </Pressable>
    );
  }

  const borderRadius = shape === 'circular' ? circle / 2 : theme.radius.medium;

  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={[hit, style]}>
      {({ pressed }) => (
        <View
          style={{
            width: circle,
            height: circle,
            borderRadius,
            borderWidth: theme.size.border,
            borderColor: theme.colors.border.hairline,
            backgroundColor: pressed ? (pressedBackgroundColor ?? theme.colors.surface.pressed) : (backgroundColor ?? 'transparent'),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon && <Icon name={icon} size={ICON_SIZE[size]} color={iconColor} />}
        </View>
      )}
    </Pressable>
  );
}
