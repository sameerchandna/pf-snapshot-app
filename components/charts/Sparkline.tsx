import React from 'react';
import { useTheme } from '../../ui/theme/useTheme';
import GlassLineChart from './GlassLineChart';
import type { Point } from '../../ui/charts/geometry';

type Props = {
  points: Point[];
  accessibilityLabel?: string;
};

/** Axis-less glow line with an end dot — the Today net-worth trend. */
export default function Sparkline({ points, accessibilityLabel }: Props) {
  const { theme } = useTheme();
  return (
    <GlassLineChart
      series={[{ id: 'spark', kind: 'primary', points }]}
      height={theme.size.chartHeight.spark}
      padding="spark"
      yTicks="none"
      endDot
      accessibilityLabel={accessibilityLabel}
    />
  );
}
