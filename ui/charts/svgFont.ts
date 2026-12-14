import type { Theme } from '../theme/theme';

type TypeToken = Theme['typography'][keyof Theme['typography']];

/** SVG <Text> takes font props rather than a style object; this adapts a type token. */
export function svgFont(token: TypeToken): { fontFamily: string; fontSize: number } {
  return { fontFamily: token.fontFamily, fontSize: token.fontSize };
}
