import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassCard from './glass/GlassCard';
import SectionHeader from './SectionHeader';
import ListRow from './ListRow';

type Props = {
  /** e.g. "Net Worth = Total Assets − Total Liabilities" */
  formula: string;
  inputs: { label: string; value: string }[];
  /** Pre-formatted result (Snapshot screens use full currency). */
  result: string;
  note?: string;
};

/** "How it's calculated / Inputs / Result" trio shared by the derived-value detail screens. */
export default function CalculationBreakdown({ formula, inputs, result, note }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.layout.cardGap }}>
      <GlassCard>
        <SectionHeader variant="card" title="How it's calculated" />
        <Text style={[theme.typography.body, { color: theme.colors.text.legend }]}>{formula}</Text>
      </GlassCard>

      <GlassCard>
        <SectionHeader variant="card" title="Inputs" />
        {inputs.map((input, i) => (
          <ListRow key={input.label} title={input.label} value={input.value} divider={i < inputs.length - 1} />
        ))}
      </GlassCard>

      <GlassCard>
        <SectionHeader variant="card" title="Result" />
        <Text style={[theme.typography.valueLarge, { color: theme.colors.text.primary }]}>{result}</Text>
        {note ? <Text style={[theme.typography.caption, { color: theme.colors.text.secondary, marginTop: theme.spacing.tiny }]}>{note}</Text> : null}
      </GlassCard>
    </View>
  );
}
