import React, { useId, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Line, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../ui/theme/useTheme';
import {
  areaPath,
  bandPath,
  estimateTextWidth,
  invertScale,
  linearScale,
  monotonePath,
  nearestIndex,
  niceTicks,
  stackSeries,
  type Point,
} from '../../ui/charts/geometry';
import { svgFont } from '../../ui/charts/svgFont';
import type { chartPadding } from '../../ui/theme/tokens';

export type ChartSeries = {
  id: string;
  points: Point[];
  /** `primary`: gradient glow line. `baseline`: dashed comparison line. `secondary`: thin muted context line. `area`: stacked band. */
  kind: 'primary' | 'baseline' | 'secondary' | 'area';
  /** Bands with the same stackGroup stack in array order. */
  stackGroup?: string;
  /** Primary only: fill the area under the line (default true). */
  area?: boolean;
  /** `dim` fades a series that isn't the active highlight. */
  emphasis?: 'normal' | 'dim';
};

export type ChartMarker = {
  x: number;
  label?: string;
  kind: 'accent' | 'neutral';
  /** Draw a vertical dashed reference line through the marker. */
  line?: boolean;
};

type Props = {
  series: ChartSeries[];
  height: number;
  /** Defaults to the measured container width. */
  width?: number;
  padding?: keyof typeof chartPadding;
  yTicks?: 'right' | 'none';
  /** Explicit y tick values (defaults to nice ticks over the domain). */
  yTickValues?: number[];
  xTicks?: number[];
  formatY?: (v: number) => string;
  formatX?: (v: number) => string;
  yDomain?: readonly [number, number];
  markers?: ChartMarker[];
  selectedX?: number;
  onSelectX?: (x: number) => void;
  tooltip?: (x: number) => string;
  endDot?: boolean;
  accessibilityLabel?: string;
};

type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box, pad: number) =>
  a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

const Y_HEADROOM = 1.08;
const Y_TICK_COUNT = 3;

function valueAt(points: readonly Point[], x: number): number | undefined {
  if (points.length === 0) return undefined;
  if (x <= points[0].x) return points[0].y;
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i].x) {
      const a = points[i - 1];
      const b = points[i];
      return b.x === a.x ? b.y : a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y);
    }
  }
  return points[points.length - 1].y;
}

/**
 * Glass line chart drawn with react-native-svg (identical on iOS, Android, web).
 * Gradient stroke + under-stroke glow, gradient area, dashed baseline, stacked
 * bands, markers with pill labels and a scrubbable tooltip — all styled from tokens.
 */
export default function GlassLineChart({
  series,
  height,
  width: widthProp,
  padding = 'hero',
  yTicks = 'right',
  yTickValues: yTickValuesProp,
  xTicks,
  formatY = String,
  formatX = String,
  yDomain,
  markers = [],
  selectedX,
  onSelectX,
  tooltip,
  endDot = false,
  accessibilityLabel,
}: Props) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [measured, setMeasured] = useState(0);
  const width = widthProp ?? measured;
  const pad = theme.chartPadding[padding];
  const { colors, size, opacity, typography } = theme;

  const plotLeft = pad.left;
  const plotRight = width - pad.right;

  const geometry = useMemo(() => {
    const lines = series.filter((s) => s.kind !== 'area');
    const bands = series.filter((s) => s.kind === 'area');
    const groups = new Map<string, ChartSeries[]>();
    bands.forEach((b) => groups.set(b.stackGroup ?? b.id, [...(groups.get(b.stackGroup ?? b.id) ?? []), b]));
    const stacks = [...groups.values()].map((layers) => ({ layers, stacked: stackSeries(layers.map((l) => l.points)) }));

    const xs = series.flatMap((s) => s.points.map((p) => p.x));
    const ys = [
      ...lines.flatMap((s) => s.points.map((p) => p.y)),
      ...stacks.flatMap((g) => g.stacked.flatMap((layer) => layer.map((p) => p.y1))),
    ];
    const xDomain: [number, number] = [Math.min(...xs), Math.max(...xs)];
    const rawMin = Math.min(0, ...ys);
    const rawMax = Math.max(...ys, rawMin + 1);
    const y: readonly [number, number] = yDomain ?? [rawMin, rawMax * Y_HEADROOM];
    return { lines, stacks, xDomain, yDomain: y };
  }, [series, yDomain]);

  const sx = linearScale(geometry.xDomain, [plotLeft, plotRight]);

  // Marker pills live in a dedicated lane at the bottom of the plot (above the x-axis labels);
  // pills that would overlap horizontally stack into extra rows. The curve is drawn above the lane.
  const pillLayout = useMemo(() => {
    const t = size.chartLabel;
    const placed: Array<{ x: number; w: number; row: number }> = [];
    const items = markers.map((m) => {
      if (!m.label) return undefined;
      const w = estimateTextWidth(m.label, typography.pill.fontSize) + t.paddingX * 2;
      const x = Math.max(plotLeft, Math.min(plotRight - w, sx(m.x) - w / 2));
      let row = 0;
      while (placed.some((p) => p.row === row && x < p.x + p.w + t.gap / 2 && p.x < x + w + t.gap / 2)) row += 1;
      const item = { x, w, row };
      placed.push(item);
      return item;
    });
    const rows = placed.reduce((n, p) => Math.max(n, p.row + 1), 0);
    return { items, rows };
  }, [markers, plotLeft, plotRight, size.chartLabel, typography.pill.fontSize, sx]);

  const laneHeight = pillLayout.rows > 0 ? pillLayout.rows * (size.chartLabel.height + size.chartLabel.gap / 2) + size.chartLabel.gap : 0;
  const plot = { left: plotLeft, right: plotRight, top: pad.top, bottom: height - pad.bottom };
  /** Bottom of the curve area: the axis line minus the pill lane. */
  const curveBottom = plot.bottom - laneHeight;
  const sy = linearScale(geometry.yDomain, [curveBottom, plot.top]);
  const toScreen = (points: readonly Point[]): Point[] => points.map((p) => ({ x: sx(p.x), y: sy(p.y) }));

  const primary = geometry.lines.filter((s) => s.kind === 'primary');
  const lead = primary[0];
  const yTickValues = yTicks === 'right' ? (yTickValuesProp ?? niceTicks(geometry.yDomain[0], geometry.yDomain[1], Y_TICK_COUNT)) : [];
  const xTickValues = xTicks ?? [];
  const accentLine = colors.accent.line;

  // Scrub gesture: refs keep the single PanResponder in sync with the latest geometry.
  const scrubRef = useRef({ width, plot, domain: geometry.xDomain, xs: [] as number[], onSelectX });
  scrubRef.current = {
    width,
    plot,
    domain: geometry.xDomain,
    xs: lead ? lead.points.map((p) => p.x) : [],
    onSelectX,
  };
  const pan = useMemo(() => {
    const select = (locationX: number) => {
      const s = scrubRef.current;
      if (!s.onSelectX || s.xs.length === 0 || s.plot.right <= s.plot.left) return;
      const clamped = Math.max(s.plot.left, Math.min(s.plot.right, locationX));
      const x = invertScale(s.domain, [s.plot.left, s.plot.right])(clamped);
      s.onSelectX(s.xs[nearestIndex(s.xs, x)]);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !!scrubRef.current.onSelectX,
      onMoveShouldSetPanResponder: () => !!scrubRef.current.onSelectX,
      onPanResponderGrant: (e) => select(e.nativeEvent.locationX),
      onPanResponderMove: (e) => select(e.nativeEvent.locationX),
    });
  }, []);

  const onLayout = (e: LayoutChangeEvent) => {
    if (widthProp === undefined) setMeasured(e.nativeEvent.layout.width);
  };

  const dot = (key: string, cx: number, cy: number, kind: 'accent' | 'neutral') => {
    const stroke = kind === 'accent' ? colors.chart.markerAccent : colors.chart.marker;
    return (
      <G key={key}>
        {kind === 'accent' && <Circle cx={cx} cy={cy} r={size.chartDot.halo} fill={stroke} opacity={opacity.markerHalo} />}
        <Circle cx={cx} cy={cy} r={size.chartDot.radius} fill={colors.chart.dotFill} stroke={stroke} strokeWidth={size.chartStroke.line - 1} />
      </G>
    );
  };

  const pill = (key: string, r: Box, text: string, bg: string, fg: string) => {
    const t = size.chartLabel;
    return (
      <G key={key}>
        <Rect x={r.x} y={r.y} width={r.w} height={r.h} rx={t.radius} fill={bg} />
        <SvgText x={r.x + r.w / 2} y={r.y + r.h / 2 + typography.pill.fontSize / 3} fill={fg} {...svgFont(typography.pill)} textAnchor="middle">
          {text}
        </SvgText>
      </G>
    );
  };

  const labelRects: Array<Box | undefined> = pillLayout.items.map((it) =>
    it
      ? {
          x: it.x,
          y: plot.bottom - size.chartLabel.height - it.row * (size.chartLabel.height + size.chartLabel.gap / 2) - size.chartLabel.gap / 2,
          w: it.w,
          h: size.chartLabel.height,
        }
      : undefined,
  );

  /** Tooltip: above the point, else below, else pinned to the top of the plot — kept inside the curve area (never over a pill or the y labels). */
  const tooltipRect = (text: string, px: number, py: number): Box => {
    const t = size.chartTooltip;
    const w = estimateTextWidth(text, typography.pill.fontSize) + t.paddingX * 2;
    const x = Math.max(plot.left, Math.min(plot.right - w, px - w / 2));
    const candidates: Box[] = [
      { x, y: py - t.gap - t.height, w, h: t.height },
      { x, y: py + t.gap, w, h: t.height },
      { x, y: plot.top, w, h: t.height },
    ];
    const labels = labelRects.filter((r): r is Box => !!r);
    return (
      candidates.find((c) => c.y >= 0 && c.y + c.h <= curveBottom && !labels.some((l) => overlaps(l, c, 0))) ??
      candidates[2]
    );
  };

  const empty = width <= 0 || series.every((s) => s.points.length === 0);
  const selectedY = selectedX !== undefined && lead ? valueAt(lead.points, selectedX) : undefined;

  return (
    <View style={[styles.wrap, { height }]} onLayout={onLayout} {...(onSelectX ? pan.panHandlers : {})}>
      {empty ? null : (
        <Svg width={width} height={height} accessibilityLabel={accessibilityLabel}>
          <Defs>
            <LinearGradient id={`${uid}stroke`} gradientUnits="userSpaceOnUse" x1={plot.left} y1={0} x2={plot.right} y2={0}>
              <Stop offset={0} stopColor={accentLine[0]} />
              <Stop offset={1} stopColor={accentLine[1]} />
            </LinearGradient>
            <LinearGradient id={`${uid}area`} x1={0} y1={0} x2={0} y2={1}>
              <Stop offset={0} stopColor={accentLine[0]} stopOpacity={colors.chart.areaOpacity} />
              <Stop offset={1} stopColor={accentLine[0]} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {/* grid + y labels */}
          {yTickValues.map((v) => (
            <G key={`y${v}`}>
              <Line x1={plot.left} x2={plot.right} y1={sy(v)} y2={sy(v)} stroke={colors.chart.grid} strokeWidth={size.chartStroke.grid} strokeDasharray={size.chartDash.grid.join(',')} />
              <SvgText x={width - pad.right + size.chartTickGap} y={sy(v) - size.chartTickGap} fill={colors.chart.label} {...svgFont(typography.tick)} textAnchor="start">
                {formatY(v)}
              </SvgText>
            </G>
          ))}
          <Line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke={colors.chart.grid} strokeWidth={size.chartStroke.grid} />
          {xTickValues.map((v) => (
            <SvgText key={`x${v}`} x={sx(v)} y={height - size.chartTickGap} fill={colors.chart.label} {...svgFont(typography.tick)} textAnchor="middle">
              {formatX(v)}
            </SvgText>
          ))}

          {/* stacked bands */}
          {geometry.stacks.map((group) =>
            group.layers.map((layer, k) => (
              <Path
                key={layer.id}
                d={bandPath(
                  toScreen(group.stacked[k].map((p) => ({ x: p.x, y: p.y1 }))),
                  toScreen(group.stacked[k].map((p) => ({ x: p.x, y: p.y0 }))),
                )}
                fill={colors.segments[k % colors.segments.length]}
                opacity={layer.emphasis === 'dim' ? opacity.dim : opacity.areaLayer}
              />
            )),
          )}

          {/* baseline (dashed) */}
          {geometry.lines
            .filter((s) => s.kind === 'baseline')
            .map((s) => (
              <Path key={s.id} d={monotonePath(toScreen(s.points))} fill="none" stroke={colors.chart.baseline} strokeWidth={size.chartStroke.baseline} strokeDasharray={size.chartDash.baseline.join(',')} strokeLinecap="round" opacity={s.emphasis === 'dim' ? opacity.dim : undefined} />
            ))}

          {/* secondary: thin muted context lines */}
          {geometry.lines
            .filter((s) => s.kind === 'secondary')
            .map((s) => (
              <Path key={s.id} d={monotonePath(toScreen(s.points))} fill="none" stroke={colors.chart.baseline} strokeWidth={size.chartStroke.grid} strokeLinecap="round" opacity={opacity.dim} />
            ))}

          {/* primary: area, glow, line */}
          {primary.map((s, i) => {
            const screen = toScreen(s.points);
            const d = monotonePath(screen);
            const dim = s.emphasis === 'dim' ? opacity.dim : undefined;
            return (
              <G key={s.id} opacity={dim}>
                {(s.area ?? i === 0) && <Path d={areaPath(screen, curveBottom)} fill={`url(#${uid}area)`} />}
                <Path d={d} fill="none" stroke={`url(#${uid}stroke)`} strokeWidth={size.chartStroke.glowOuter} strokeLinecap="round" strokeLinejoin="round" opacity={colors.chart.glowOpacity * opacity.glowOuter} />
                <Path d={d} fill="none" stroke={`url(#${uid}stroke)`} strokeWidth={size.chartStroke.glowInner} strokeLinecap="round" strokeLinejoin="round" opacity={colors.chart.glowOpacity * opacity.glowInner} />
                <Path d={d} fill="none" stroke={`url(#${uid}stroke)`} strokeWidth={size.chartStroke.line} strokeLinecap="round" strokeLinejoin="round" />
              </G>
            );
          })}

          {/* marker reference lines, dots, labels */}
          {markers.map((m, i) => {
            const cx = sx(m.x);
            const y = lead ? valueAt(lead.points, m.x) : undefined;
            const lineEnd = labelRects[i]?.y ?? curveBottom;
            return (
              <G key={`m${i}`}>
                {m.line && <Line x1={cx} x2={cx} y1={plot.top} y2={lineEnd}stroke={colors.chart.baseline} strokeWidth={size.chartStroke.grid} strokeDasharray={size.chartDash.ref.join(',')} />}
                {y !== undefined && dot(`d${i}`, cx, sy(y), m.kind)}
                {m.label && labelRects[i] && pill(`l${i}`, labelRects[i] as Box, m.label, colors.chart.markerPill.bg, colors.chart.markerPill.fg)}
              </G>
            );
          })}

          {endDot && lead && lead.points.length > 0 && (() => {
            const last = lead.points[lead.points.length - 1];
            return dot('end', sx(last.x), sy(last.y), 'accent');
          })()}

          {/* selection cursor + tooltip */}
          {selectedX !== undefined && selectedY !== undefined && (
            <G>
              <Line x1={sx(selectedX)} x2={sx(selectedX)} y1={plot.top} y2={curveBottom} stroke={colors.chart.baseline} strokeWidth={size.chartStroke.grid} strokeDasharray={size.chartDash.ref.join(',')} />
              {dot('sel', sx(selectedX), sy(selectedY), 'accent')}
              {tooltip &&
                (() => {
                  const text = tooltip(selectedX);
                  const r = tooltipRect(text, sx(selectedX), sy(selectedY));
                  return (
                    <G>
                      <Rect x={r.x} y={r.y} width={r.w} height={r.h} rx={size.chartTooltip.radius} fill={colors.chart.tooltip.bg} stroke={colors.chart.tooltip.border} strokeWidth={size.border} />
                      <SvgText x={r.x + r.w / 2} y={r.y + r.h / 2 + typography.pill.fontSize / 3} fill={colors.chart.tooltip.fg} {...svgFont(typography.pill)} textAnchor="middle">
                        {text}
                      </SvgText>
                    </G>
                  );
                })()}
            </G>
          )}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch' },
});
