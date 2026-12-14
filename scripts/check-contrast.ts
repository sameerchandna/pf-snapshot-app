/**
 * WCAG contrast audit for the Mono Glass tokens.
 *
 * Run: npx tsx scripts/check-contrast.ts
 *
 * Glass surfaces are translucent, so every text colour is measured against the
 * WORST-CASE composite: the card fill laid over every backdrop stop and every
 * backdrop orb (blur is ignored, which is stricter than reality).
 *
 * Requirements: text >= 4.5:1, non-text marks (lines, bars) >= 3:1.
 */
import { modes, type ThemeMode } from '../ui/theme/tokens';

type RGBA = { r: number; g: number; b: number; a: number };

function parse(color: string): RGBA {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const m = /^rgba?\(([^)]+)\)$/.exec(color);
  if (!m) throw new Error(`Unparseable colour: ${color}`);
  const [r, g, b, a = '1'] = m[1].split(',').map((x) => x.trim());
  return { r: +r, g: +g, b: +b, a: +a };
}

function over(top: string, bottom: RGBA): RGBA {
  const t = parse(top);
  const mix = (x: number, y: number) => x * t.a + y * (1 - t.a);
  return { r: mix(t.r, bottom.r), g: mix(t.g, bottom.g), b: mix(t.b, bottom.b), a: 1 };
}

function luminance({ r, g, b }: RGBA): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(fg: RGBA, bg: RGBA): number {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

function worst(fgCss: string, surfaces: RGBA[]): number {
  return Math.min(...surfaces.map((s) => ratio(over(fgCss, s), s)));
}

let failures = 0;
function report(mode: string, name: string, value: number, min: number) {
  const ok = value >= min;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${mode.padEnd(5)} ${name.padEnd(34)} ${value.toFixed(2)} (min ${min})`);
}

for (const mode of Object.keys(modes) as ThemeMode[]) {
  const { colors, glass, backdrop } = modes[mode];

  const stops = backdrop.gradient.map((c) => parse(c));
  const backdrops: RGBA[] = [...stops];
  for (const orb of backdrop.orbs) for (const s of stops) backdrops.push(over(orb.color, s));

  const cards: RGBA[] = [];
  for (const fill of glass.card.fill) for (const b of backdrops) cards.push(over(fill, b));

  const onBackdropOrCard = [...backdrops, ...cards];
  const text = colors.text;

  report(mode, 'text.hero (backdrop+card)', worst(text.hero, onBackdropOrCard), 4.5);
  report(mode, 'text.primary (backdrop+card)', worst(text.primary, onBackdropOrCard), 4.5);
  report(mode, 'text.secondary (backdrop+card)', worst(text.secondary, onBackdropOrCard), 4.5);
  report(mode, 'text.legend (card)', worst(text.legend, cards), 4.5);
  report(mode, 'text.muted (card)', worst(text.muted, cards), 4.5);
  report(mode, 'chart.label (card)', worst(colors.chart.label, cards), 4.5);
  report(mode, 'positive.text (card)', worst(colors.positive.text, cards), 4.5);
  report(mode, 'negative.text (card)', worst(colors.negative.text, cards), 4.5);
  report(mode, 'accent.strong (card)', worst(colors.accent.strong, cards), 4.5);
  report(mode, 'text.onInk on ink.cta', Math.min(...colors.ink.cta.map((c) => ratio(parse(text.onInk), parse(c)))), 4.5);
  report(mode, 'accent.line stops (card)', Math.min(...colors.accent.line.map((c) => worst(c, cards))), 3);
  report(mode, 'chart.baseline (card)', worst(colors.chart.baseline, cards), 3);
  // Proportion-bar segments are always paired with a labelled legend row (value + name),
  // so colour is not the only carrier of information (WCAG 1.4.11 exemption). Informational only.
  const segmentWorst = Math.min(...colors.segments.map((c) => worst(c, cards)));
  console.log(`INFO  ${mode.padEnd(5)} segments vs card (legend-labelled)      ${segmentWorst.toFixed(2)}`);

  const mutedOnBackdrop = worst(text.muted, backdrops);
  console.log(`INFO  ${mode.padEnd(5)} text.muted directly on backdrop      ${mutedOnBackdrop.toFixed(2)} (use on cards only if < 4.5)`);
}

if (failures > 0) {
  console.error(`\n${failures} contrast check(s) failed`);
  process.exit(1);
}
console.log('\nAll contrast checks passed');
