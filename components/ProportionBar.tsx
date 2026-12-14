import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ui/theme/useTheme';

export type SegmentTone = 'seg0' | 'seg1' | 'seg2' | 'positive' | 'track';

export type BarSegment = { value: number; tone: SegmentTone };

type BarProps = {
  segments: BarSegment[];
  height?: 'bar' | 'ratio';
};

/** Proportional segmented bar. Segment widths are flex weights, so zero/negative values collapse. */
export function ProportionBar({ segments, height = 'bar' }: BarProps) {
  const { theme } = useTheme();
  const barHeight = height === 'bar' ? theme.size.barSegment : theme.size.ratioBar;

  return (
    <View style={[styles.row, { height: barHeight, gap: theme.spacing.xs }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {segments
        .filter((s) => s.value > 0)
        .map((s, i) => {
          const common = { flex: s.value, borderRadius: theme.radius.pill, height: barHeight } as const;
          if (s.tone === 'positive') {
            return <LinearGradient key={i} colors={theme.colors.positive.fill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={common} />;
          }
          const color =
            s.tone === 'track'
              ? theme.colors.track
              : theme.colors.segments[{ seg0: 0, seg1: 1, seg2: 2 }[s.tone]];
          return <View key={i} style={[common, { backgroundColor: color }]} />;
        })}
    </View>
  );
}

export type LegendItem = {
  label: string;
  value: string;
  tone: SegmentTone;
  onPress?: () => void;
};

/** Two-column legend: dot + label on the left, value on the right. Rows with onPress are tappable. */
export function Legend({ items }: { items: LegendItem[] }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.legend, { gap: theme.spacing.md, columnGap: theme.spacing.xl }]}>
      {items.map((item) => {
        const dot =
          item.tone === 'positive'
            ? theme.colors.positive.fill[0]
            : item.tone === 'track'
              ? theme.colors.track
              : theme.colors.segments[{ seg0: 0, seg1: 1, seg2: 2 }[item.tone]];
        const row = (
          <View style={[styles.legendRow, { gap: theme.spacing.sm }]}>
            <View style={{ width: theme.size.legendDot, height: theme.size.legendDot, borderRadius: theme.size.legendDot / 2, backgroundColor: dot }} />
            <Text style={[theme.typography.legend, styles.label, { color: theme.colors.text.legend }]} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={[theme.typography.rowValue, { color: theme.colors.text.primary }]}>{item.value}</Text>
          </View>
        );
        return item.onPress ? (
          <Pressable key={item.label} onPress={item.onPress} accessibilityRole="button" accessibilityLabel={`${item.label} ${item.value}`} style={styles.legendCell}>
            {row}
          </Pressable>
        ) : (
          <View key={item.label} style={styles.legendCell}>
            {row}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap' },
  legendCell: { flexBasis: '45%', flexGrow: 1 },
  legendRow: { flexDirection: 'row', alignItems: 'center' },
  label: { flex: 1 },
});
