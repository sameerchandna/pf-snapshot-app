import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ui/theme/useTheme';
import type { ThemeIconSize } from '../ui/theme/theme';

export type IconSize = ThemeIconSize;
export type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  name: IconName;
  size?: IconSize;
  color?: string;
  style?: StyleProp<TextStyle>;
};

/**
 * The one icon entry point (Ionicons). Sizes come from `theme.size.icon`;
 * colour defaults to secondary text. For tappable icons use IconButton.
 */
export default function Icon({ name, size = 'base', color, style }: Props) {
  const { theme } = useTheme();

  return (
    <Ionicons
      name={name}
      size={theme.size.icon[size]}
      color={color ?? theme.colors.text.secondary}
      style={style}
    />
  );
}
