import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import Icon, { type IconName } from '../Icon';
import GlassSurface from './GlassSurface';

export type PillTone = 'neutral' | 'positive' | 'negative' | 'accent';

type Props = {
  label: string;
  icon?: IconName;
  tone?: PillTone;
  /** Selected chips use the raised "active" glass. */
  selected?: boolean;
  onPress?: () => void;
  size?: 'sm' | 'md';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/** Small glass capsule: delta chips, filter chips, chart marker labels, selectors. */
export default function GlassPill({
  label,
  icon,
  tone = 'neutral',
  selected = false,
  onPress,
  size = 'md',
  accessibilityLabel,
  style,
}: Props) {
  const { theme } = useTheme();
  const toneColor = {
    neutral: theme.colors.text.legend,
    positive: theme.colors.positive.text,
    negative: theme.colors.negative.text,
    accent: theme.colors.accent.strong,
  }[tone];
  const color = selected ? theme.colors.text.primary : toneColor;
  const height = size === 'sm' ? theme.size.pillSmall : theme.size.pill;

  const surface = (pressed: boolean) => (
    <GlassSurface
      variant={selected ? 'tabActive' : 'pill'}
      radius={theme.radius.pill}
      pressed={pressed}
      contentStyle={[styles.content, { minHeight: height, paddingHorizontal: theme.spacing.base, gap: theme.spacing.xs }]}
    >
      {icon && <Icon name={icon} size="small" color={color} />}
      <Text style={[theme.typography.pill, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </GlassSurface>
  );

  if (!onPress) {
    return <View style={[styles.self, style]}>{surface(false)}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.self, style]}
    >
      {({ pressed }) => surface(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  self: { alignSelf: 'flex-start' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
