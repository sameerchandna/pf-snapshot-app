import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import MoneyText from '../MoneyText';

export type ReadoutItem = { label: string; value: number };

type Props = {
  /** Small leading caption for the row (e.g. "Scenario"). */
  caption?: string;
  items: ReadoutItem[];
};

/** Three-up readout of the values at the selected age: caption label over compact money. */
export default function ChartReadout({ caption, items }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.spacing.hair }}>
      {caption ? <Text style={[theme.typography.caption, { color: theme.colors.text.muted }]}>{caption}</Text> : null}
      <View style={[styles.row, { gap: theme.spacing.base }]}>
        {items.map((it) => (
          <View key={it.label} style={styles.cell}>
            <Text style={[theme.typography.caption, { color: theme.colors.text.secondary }]} numberOfLines={1}>
              {it.label}
            </Text>
            <MoneyText value={it.value} variant="inline" format="compact" />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, minWidth: 0 },
});
