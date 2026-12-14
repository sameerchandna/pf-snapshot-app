import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import { withOpacity } from './SketchCard';

type Props = {
  size: number;
  children?: React.ReactNode;
  borderColor?: string;
  fillColor?: string;
  fillOpacity?: number;
  strokeOpacity?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Circle surface — clean bordered circle (Urban Slate).
 * Previously rendered a hand-drawn wobbly SVG circle; the API is unchanged.
 */
export default function SketchCircle({
  size,
  children,
  borderColor,
  fillColor,
  fillOpacity = 1,
  strokeOpacity = 1,
  style,
}: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          // Geometric half-radius for a perfect circle
          borderRadius: size / 2,
          backgroundColor: withOpacity(fillColor ?? theme.colors.surface.solid, fillOpacity),
          borderColor: withOpacity(borderColor ?? theme.colors.border.default, strokeOpacity),
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
