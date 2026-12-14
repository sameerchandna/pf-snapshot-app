import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import {
  formatCurrencyCompact,
  formatCurrencyCompactSigned,
  formatCurrencyFull,
  formatCurrencyFullAlwaysSigned,
  formatCurrencyFullSigned,
} from '../ui/formatters';

type Variant = 'hero' | 'large' | 'medium' | 'value' | 'inline';
type Tone = 'neutral' | 'auto' | 'positive' | 'negative';

type Props = {
  value: number;
  variant?: Variant;
  /** `full` for Snapshot screens, `compact` for Projection / charts. */
  format?: 'full' | 'compact';
  /** `auto`: minus only when negative. `always`: explicit + / −. `none`: magnitude only. */
  sign?: 'auto' | 'always' | 'none';
  /** `auto` colours positive values green and negative values red. */
  tone?: Tone;
  suffix?: string;
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
};

/** Formats money exclusively through ui/formatters.ts and styles it with the tabular money type tokens. */
export default function MoneyText({
  value,
  variant = 'value',
  format = 'full',
  sign = 'auto',
  tone = 'neutral',
  suffix,
  numberOfLines = 1,
  style,
}: Props) {
  const { theme } = useTheme();
  const type = {
    hero: theme.typography.display,
    large: theme.typography.valueLarge,
    medium: theme.typography.valueMedium,
    value: theme.typography.value,
    inline: theme.typography.rowValue,
  }[variant];

  const resolved: Exclude<Tone, 'auto'> = tone === 'auto' ? (value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral') : tone;
  const color = {
    neutral: variant === 'hero' ? theme.colors.text.hero : theme.colors.text.primary,
    positive: theme.colors.positive.text,
    negative: theme.colors.negative.text,
  }[resolved];

  const magnitude = sign === 'none' ? Math.abs(value) : value;
  const text =
    format === 'compact'
      ? sign === 'always' || (sign === 'auto' && magnitude < 0)
        ? formatCurrencyCompactSigned(magnitude)
        : formatCurrencyCompact(magnitude)
      : sign === 'always'
        ? formatCurrencyFullAlwaysSigned(magnitude)
        : sign === 'auto'
          ? formatCurrencyFullSigned(magnitude)
          : formatCurrencyFull(magnitude);

  return (
    <Text style={[type, { color }, style]} numberOfLines={numberOfLines} adjustsFontSizeToFit>
      {text}
      {suffix ?? ''}
    </Text>
  );
}
