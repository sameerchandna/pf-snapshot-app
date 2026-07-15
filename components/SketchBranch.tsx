import React, { useMemo } from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/**
 * diverge — one source at top-center fans out to two endpoints at bottom-left and bottom-right (arrows at tips)
 * converge — two sources at top-left and top-right merge into one endpoint at bottom-center (arrow at tip)
 */
type BranchMode = 'diverge' | 'converge';

interface SketchBranchProps {
  /** Horizontal span of the V opening */
  width: number;
  /** Vertical span (stem height) */
  height: number;
  mode?: BranchMode;
  color?: string;
  strokeWidth?: number;
  arrowSize?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Branch connector — clean smooth bezier curves with crisp arrowheads (Urban Slate).
 * Previously rendered hand-drawn wobbly double-strokes; the API and geometry are unchanged,
 * only the noise/second-pass have been dropped.
 */
export default function SketchBranch({
  width,
  height,
  mode = 'diverge',
  color = '#DCD8D9',
  strokeWidth = 1.5,
  arrowSize = 7,
  style,
}: SketchBranchProps) {
  const paths = useMemo(() => {
    const result: string[] = [];
    const cx = width / 2;

    if (mode === 'diverge') {
      // Two arms from top-center (cx, 0) → bottom-left (0, height) and bottom-right (width, height)
      const lcp1x = cx, lcp1y = height * 0.40;
      const lcp2x = width * 0.12, lcp2y = height * 0.82;
      result.push(`M ${cx} 0 C ${lcp1x} ${lcp1y} ${lcp2x} ${lcp2y} 0 ${height}`);

      const rcp1x = cx, rcp1y = height * 0.40;
      const rcp2x = width * 0.88, rcp2y = height * 0.82;
      result.push(`M ${cx} 0 C ${rcp1x} ${rcp1y} ${rcp2x} ${rcp2y} ${width} ${height}`);

      arrowHead(result, 0, height, 0 - width * 0.12, height - height * 0.82, arrowSize);
      arrowHead(result, width, height, width - width * 0.88, height - height * 0.82, arrowSize);
    } else {
      // Two arms from top-left (0, 0) and top-right (width, 0) → bottom-center (cx, height)
      const lcp1x = width * 0.12, lcp1y = height * 0.18;
      const lcp2x = cx, lcp2y = height * 0.60;
      result.push(`M 0 0 C ${lcp1x} ${lcp1y} ${lcp2x} ${lcp2y} ${cx} ${height}`);

      const rcp1x = width * 0.88, rcp1y = height * 0.18;
      const rcp2x = cx, rcp2y = height * 0.60;
      result.push(`M ${width} 0 C ${rcp1x} ${rcp1y} ${rcp2x} ${rcp2y} ${cx} ${height}`);

      arrowHead(result, cx, height, 0, height * 0.40, arrowSize);
    }

    return result;
  }, [width, height, mode, arrowSize]);

  return (
    <View style={[{ width, height }, style]}>
      <Svg width={width} height={height}>
        {paths.map((d, i) => (
          <Path
            key={i}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        ))}
      </Svg>
    </View>
  );
}

/** Draws two clean arrowhead wings at (ex, ey) pointing in direction (dx, dy). */
function arrowHead(
  result: string[],
  ex: number, ey: number,
  dx: number, dy: number,
  arrowSize: number,
) {
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len, uy = dy / len;   // unit: toward tip
  const nx = -uy,      ny = ux;         // perpendicular

  const rx = ex - ux * arrowSize;
  const ry = ey - uy * arrowSize;
  const w = arrowSize * 0.6;

  for (const sign of [1, -1]) {
    const sx = rx + nx * w * sign;
    const sy = ry + ny * w * sign;
    const cpx = (sx + ex) / 2;
    const cpy = (sy + ey) / 2;
    result.push(`M ${sx} ${sy} Q ${cpx} ${cpy} ${ex} ${ey}`);
  }
}
