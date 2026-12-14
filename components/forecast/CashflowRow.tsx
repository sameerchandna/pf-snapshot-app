import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import ListRow from '../ListRow';
import IconTile from '../IconTile';
import type { IconName } from '../Icon';

type Props = {
  title: string;
  description: string;
  /** Baseline value, already formatted. */
  valueText: string;
  icon: IconName;
  /** `feature` marks outcome rows (net income, available cash, surplus). */
  tone?: 'neutral' | 'positive' | 'feature';
  /** When a scenario is active: its value (or an en dash if unchanged) and the signed delta. */
  scenarioValueText?: string;
  deltaValueText?: string;
  divider?: boolean;
};

/** One line of the projected cash-flow list: baseline value, plus scenario value + delta when a scenario is active. */
export default function CashflowRow({
  title,
  description,
  valueText,
  icon,
  tone = 'neutral',
  scenarioValueText,
  deltaValueText,
  divider = true,
}: Props) {
  const { theme } = useTheme();
  const hasScenario = scenarioValueText !== undefined;

  return (
    <ListRow
      leading={<IconTile icon={icon} tone={tone} />}
      title={title}
      subtitle={description}
      divider={divider}
      value={
        <View style={styles.values}>
          <Text style={[theme.typography.rowValue, { color: hasScenario ? theme.colors.text.muted : theme.colors.text.primary }]}>
            {valueText}
          </Text>
          {hasScenario ? (
            <Text style={[theme.typography.rowValue, { color: theme.colors.accent.strong }]}>{scenarioValueText}</Text>
          ) : null}
          {deltaValueText !== undefined ? (
            <Text style={[theme.typography.caption, { color: theme.colors.accent.strong }]}>{deltaValueText}</Text>
          ) : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  values: { alignItems: 'flex-end' },
});
