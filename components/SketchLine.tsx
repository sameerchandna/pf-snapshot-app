import React from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';

// Perpendicular extent of the container — kept from the previous SVG version so
// callers that offset by half of it keep their alignment.
const CROSS = 16;

interface SketchLineProps {
  length: number;
  color?: string;
  strokeWidth?: number;
  orientation?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
}

/**
 * Connector line — clean straight line (Urban Slate).
 * Previously rendered a hand-drawn wobbly SVG stroke; the API is unchanged.
 */
export default function SketchLine({
  length,
  color = '#DCD8D9',
  strokeWidth = 1.5,
  orientation = 'vertical',
  style,
}: SketchLineProps) {
  const isVertical = orientation === 'vertical';
  const width = isVertical ? CROSS : length;
  const height = isVertical ? length : CROSS;

  return (
    <View style={[{ width, height, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View
        style={{
          backgroundColor: color,
          width: isVertical ? strokeWidth : length,
          height: isVertical ? length : strokeWidth,
          borderRadius: strokeWidth / 2,
        }}
      />
    </View>
  );
}
