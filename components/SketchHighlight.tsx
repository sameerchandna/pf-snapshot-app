import React from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import { radius } from '../ui/theme/theme';

interface SketchHighlightProps {
  /** Tint colour — should be semi-transparent. */
  color?: string;
  /** Horizontal padding of the tint block around the content */
  paddingH?: number;
  /** Vertical padding of the tint block around the content */
  paddingV?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/**
 * Emphasis tint — soft rounded background block behind content (Urban Slate).
 * Previously rendered a hand-drawn highlighter swipe; the API is unchanged.
 */
export default function SketchHighlight({
  color = 'rgba(107, 124, 152, 0.14)',
  paddingH = 7,
  paddingV = 3,
  style,
  children,
}: SketchHighlightProps) {
  return (
    <View
      style={[
        {
          alignSelf: 'center',
          backgroundColor: color,
          borderRadius: radius.segment,
          paddingHorizontal: paddingH,
          paddingVertical: paddingV,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
