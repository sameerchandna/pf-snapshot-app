import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../ui/theme/useTheme';

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Screen background: vertical gradient + six soft "orbs" the glass surfaces
 * refract. Orbs are radial gradients (identical on web and native; no blur
 * pass). With Reduce Transparency the theme supplies a flat gradient and no orbs.
 */
export default function GlassBackdrop({ children, style }: Props) {
  const { theme } = useTheme();
  const { gradient, stops, orbs, orbProfile, orbSpread } = theme.backdrop;
  const overscan = ((orbSpread - 1) / 2);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.bg.base }, style]}>
      <LinearGradient colors={gradient} locations={stops} style={styles.layer} />
      {orbs.map((orb, i) => {
        const box = orb.size * orbSpread;
        const inset = orb.size * overscan;
        const position: ViewStyle = {
          top: orb.top - inset,
          width: box,
          height: box,
          ...(orb.left !== undefined ? { left: orb.left - inset } : { right: (orb.right ?? 0) - inset }),
        };
        const id = `orb-${i}`;
        return (
          <Svg key={id} style={[styles.orb, position]} width={box} height={box}>
            <Defs>
              <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
                {orbProfile.map(([offset, alpha]) => (
                  <Stop key={offset} offset={offset} stopColor={orb.color} stopOpacity={alpha} />
                ))}
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        );
      })}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  layer: { ...StyleSheet.absoluteFillObject, pointerEvents: 'none' },
  orb: { position: 'absolute', pointerEvents: 'none' },
});
