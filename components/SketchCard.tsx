import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';

type Props = {
  children: React.ReactNode;
  borderColor?: string;
  fillColor?: string;
  fillOpacity?: number;
  strokeOpacity?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Apply an opacity to a solid hex colour, returning rgba(). Non-hex colours pass through. */
export function withOpacity(color: string, opacity: number): string {
  if (opacity >= 1) return color;
  const hex = color.replace('#', '');
  if (!/^[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(hex)) return color;
  const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

/**
 * Card surface — clean white card with a hairline border and soft shadow (Urban Slate).
 * Previously rendered a hand-drawn wobbly SVG border; the API is unchanged.
 */
export default function SketchCard({
  children,
  borderColor,
  fillColor,
  fillOpacity = 1,
  strokeOpacity = 1,
  borderRadius = 12,
  style,
}: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: withOpacity(fillColor ?? theme.colors.bg.card, fillOpacity),
          borderColor: withOpacity(borderColor ?? theme.colors.border.default, strokeOpacity),
          borderWidth: 1,
          borderRadius,
        },
        theme.shadows.small,
        style,
      ]}
    >
      {children}
    </View>
  );
}
