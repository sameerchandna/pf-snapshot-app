import React, { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import Divider from './Divider';
import Icon from './Icon';

type ValueTone = 'neutral' | 'positive' | 'negative';

type Props = {
  title?: string;
  subtitle?: string;
  /** Right-aligned value: plain string or a node (e.g. <MoneyText variant="inline" />). */
  value?: ReactNode;
  valueTone?: ValueTone;
  leading?: ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  /** Hairline under the row. Set false on the last row of a card. */
  divider?: boolean;
  /** Custom body replacing title/subtitle. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * The standard list row: leading · title/subtitle · value · chevron.
 * Pressed state is a background change. Spacing between rows is the caller's job.
 */
export default function ListRow({
  title,
  subtitle,
  value,
  valueTone = 'neutral',
  leading,
  chevron = false,
  onPress,
  disabled = false,
  divider = true,
  children,
  style,
}: Props) {
  const { theme } = useTheme();
  const valueColor = {
    neutral: theme.colors.text.primary,
    positive: theme.colors.positive.text,
    negative: theme.colors.negative.text,
  }[valueTone];

  const body = (
    <>
      {leading ? <View style={styles.center}>{leading}</View> : null}
      <View style={styles.body}>
        {children ?? (
          <>
            {title ? <Text style={[theme.typography.rowTitle, { color: theme.colors.text.primary }]}>{title}</Text> : null}
            {subtitle ? <Text style={[theme.typography.caption, { color: theme.colors.text.secondary }]}>{subtitle}</Text> : null}
          </>
        )}
      </View>
      {value !== undefined && value !== null ? (
        typeof value === 'string' ? (
          <Text style={[theme.typography.rowValue, { color: valueColor }]}>{value}</Text>
        ) : (
          value
        )
      ) : null}
      {chevron ? <Icon name="chevron-forward" size="base" color={theme.colors.text.muted} /> : null}
    </>
  );

  const rowStyle: ViewStyle = {
    ...(disabled ? { opacity: theme.opacity.disabled } : null),
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: theme.size.hitTarget,
    paddingVertical: theme.spacing.md,
  };

  return (
    <View>
      {onPress ? (
        <Pressable
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          style={({ pressed }) => [rowStyle, { backgroundColor: pressed ? theme.colors.surface.secondary : 'transparent' }, style]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={[rowStyle, style]}>{body}</View>
      )}
      {divider ? <Divider /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
});
