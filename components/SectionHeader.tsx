import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';

type Props = {
  title: string;
  /** Right-hand text (muted) or a custom accessory. */
  right?: string | React.ReactNode;
  /** `card`: in-card label row. `group`: uppercase structural header between cards. */
  variant?: 'card' | 'group';
};

export default function SectionHeader({ title, right, variant = 'group' }: Props) {
  const { theme } = useTheme();
  const isCard = variant === 'card';
  const titleStyle = isCard ? theme.typography.cardLabel : theme.typography.groupTitle;
  const rightNode =
    typeof right === 'string' ? (
      <Text style={[theme.typography.cardLabel, { color: theme.colors.text.muted }]}>{right}</Text>
    ) : (
      right
    );

  return (
    <View
      style={[
        styles.row,
        { marginBottom: theme.spacing.sm, paddingHorizontal: isCard ? theme.spacing.zero : theme.spacing.tiny },
      ]}
      accessibilityRole="header"
    >
      <Text style={[titleStyle, styles.title, { color: theme.colors.text.secondary }]}>{title}</Text>
      {rightNode ? <View style={styles.right}>{rightNode}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flexShrink: 1 },
  right: { alignItems: 'flex-end' },
});
