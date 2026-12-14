import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ui/theme/useTheme';
import Icon, { type IconName } from './Icon';

type Props = {
  icon: IconName;
  tone?: 'neutral' | 'positive' | 'feature';
};

/** Rounded icon tile used in rows and teasers. `feature` is the high-contrast ink tile. */
export default function IconTile({ icon, tone = 'neutral' }: Props) {
  const { theme } = useTheme();
  const box = {
    width: theme.size.iconTile,
    height: theme.size.iconTile,
    borderRadius: theme.radius.iconTile,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  } as const;

  if (tone === 'feature') {
    const feature = theme.colors.iconTile.feature;
    return (
      <View style={{ borderRadius: theme.radius.iconTile, boxShadow: theme.shadows.iconTileFeature }}>
        <LinearGradient colors={feature.bg} style={box}>
          <Icon name={icon} size="tile" color={feature.fg} />
        </LinearGradient>
      </View>
    );
  }

  const flat = theme.colors.iconTile[tone];
  return (
    <View style={[box, { backgroundColor: flat.bg }]}>
      <Icon name={icon} size="tile" color={flat.fg} />
    </View>
  );
}
