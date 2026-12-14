import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ui/theme/useTheme';

type Props = {
  /** `hairline`: row separator. `section`: faded rule between blocks inside a card. */
  variant?: 'hairline' | 'section';
  style?: StyleProp<ViewStyle>;
};

export default function Divider({ variant = 'hairline', style }: Props) {
  const { theme } = useTheme();
  const height = theme.size.hairline;

  if (variant === 'section') {
    return (
      <LinearGradient
        colors={theme.colors.divider}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[{ alignSelf: 'stretch', height }, style]}
      />
    );
  }

  return <View style={[{ alignSelf: 'stretch', height, backgroundColor: theme.colors.border.hairline }, style]} />;
}
