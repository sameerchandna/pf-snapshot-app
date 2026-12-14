/**
 * Pure chart math — no styling, no React. Everything visual lives in tokens.
 */

export type Point = { x: number; y: number };

/** Maps a value from `domain` to `range` (linear, clamped to nothing). */
export function linearScale(domain: readonly [number, number], range: readonly [number, number]) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0;
  return (v: number): number => (span === 0 ? (r0 + r1) / 2 : r0 + ((v - d0) / span) * (r1 - r0));
}

/** Inverse of linearScale. */
export function invertScale(domain: readonly [number, number], range: readonly [number, number]) {
  return linearScale(range, domain);
}

/** "Nice" tick values (1/2/5 × 10^n) covering [min, max], roughly `count` of them. */
export function niceTicks(min: number, max: number, count: number): number[] {
  if (!isFinite(min) || !isFinite(max) || count < 1) return [];
  if (min === max) return [min];
  const rough = (max - min) / count;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const step = (frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10) * pow;
  const first = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = first; v <= max + step * 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}

/** Index of the entry in `xs` closest to `x`. */
export function nearestIndex(xs: readonly number[], x: number): number {
  let best = 0;
  let bestDist = Infinity;
  xs.forEach((candidate, i) => {
    const d = Math.abs(candidate - x);
    if (d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  return best;
}

const fmt = (n: number) => Number(n.toFixed(2));

/**
 * Smooth monotone cubic path (Fritsch–Carlson): passes through every point
 * and never overshoots between them, so a net-worth curve can't dip below a
 * value it never reached.
 */
export function monotonePath(points: readonly Point[]): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M${fmt(points[0].x)},${fmt(points[0].y)}`;

  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1].x - points[i].x);
    slope.push(dx[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / dx[i]);
  }

  const tangent: number[] = [slope[0]];
  for (let i = 1; i < n - 1; i++) {
    tangent.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2);
  }
  tangent.push(slope[n - 2]);

  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / slope[i];
    const b = tangent[i + 1] / slope[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      const t = 3 / h;
      tangent[i] = t * a * slope[i];
      tangent[i + 1] = t * b * slope[i];
    }
  }

  let d = `M${fmt(points[0].x)},${fmt(points[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const third = dx[i] / 3;
    d += ` C${fmt(points[i].x + third)},${fmt(points[i].y + tangent[i] * third)}`;
    d += ` ${fmt(points[i + 1].x - third)},${fmt(points[i + 1].y - tangent[i + 1] * third)}`;
    d += ` ${fmt(points[i + 1].x)},${fmt(points[i + 1].y)}`;
  }
  return d;
}

/** Closed area under `points` down to `baselineY`. */
export function areaPath(points: readonly Point[], baselineY: number): string {
  if (points.length === 0) return '';
  const first = points[0];
  const last = points[points.length - 1];
  return `${monotonePath(points)} L${fmt(last.x)},${fmt(baselineY)} L${fmt(first.x)},${fmt(baselineY)} Z`;
}

/** Closed band between an upper and a lower edge (for stacked areas). */
export function bandPath(upper: readonly Point[], lower: readonly Point[]): string {
  if (upper.length === 0 || lower.length === 0) return '';
  // Walk the upper edge left→right, then the lower edge right→left (its leading "M" becomes an "L").
  const back = monotonePath([...lower].reverse());
  return `${monotonePath(upper)} L${back.slice(1)} Z`;
}

export type StackedLayer = { x: number; y0: number; y1: number }[];

/**
 * Stacks layers on a shared x axis. `layers[k][i].y` is layer k's own height at
 * x index i; the result gives each layer's cumulative [y0, y1] band.
 */
export function stackSeries(layers: readonly (readonly Point[])[]): StackedLayer[] {
  const out: StackedLayer[] = [];
  layers.forEach((layer, k) => {
    out.push(
      layer.map((p, i) => {
        const y0 = k === 0 ? 0 : out[k - 1][i].y1;
        return { x: p.x, y0, y1: y0 + p.y };
      }),
    );
  });
  return out;
}

/** Rough text width for SVG labels (SVG has no measure API). */
export function estimateTextWidth(text: string, fontSize: number): number {
  const averageGlyphRatio = 0.58;
  return text.length * fontSize * averageGlyphRatio;
}
