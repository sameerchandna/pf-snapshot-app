import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { useTheme } from '../../ui/theme/useTheme';

export type LegendItem = { label: string; kind: 'primary' | 'baseline' };

/** Inline legend for GlassLineChart series: a short stroke sample + label. */
export default function ChartLegend({ items }: { items: LegendItem[] }) {
  const { theme } = useTheme();
  const { size, colors, typography, spacing } = theme;
  const mid = size.chartStroke.line / 2;
  return (
    <View style={[styles.row, { gap: spacing.base }]}>
      {items.map((it) => (
        <View key={it.label} style={[styles.row, { gap: spacing.xs }]}>
          <Svg width={size.legendLine} height={size.chartStroke.line}>
            <Line
              x1={0}
              x2={size.legendLine}
              y1={mid}
              y2={mid}
              stroke={it.kind === 'primary' ? colors.accent.strong : colors.chart.baseline}
              strokeWidth={it.kind === 'primary' ? size.chartStroke.line : size.chartStroke.baseline}
              strokeDasharray={it.kind === 'baseline' ? size.chartDash.baseline.join(',') : undefined}
              strokeLinecap="round"
            />
          </Svg>
          <Text style={[typography.legend, { color: colors.text.legend }]}>{it.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
