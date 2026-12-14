import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../ui/theme/useTheme';
import type { GlassVariantName } from '../../ui/theme/tokens';
import { gradientPoints } from './gradient';

type Props = {
  variant: GlassVariantName;
  radius: number;
  /** 'top' squares the bottom corners (bottom sheets). */
  corners?: 'all' | 'top';
  pressed?: boolean;
  /** Outer wrapper (layout: margin, flex, alignSelf…). Never clipped, so shadows stay visible. */
  style?: StyleProp<ViewStyle>;
  /** Inner clipped content box (padding, flexDirection, alignItems…). */
  contentStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/**
 * The one glass surface. Every glass component (card, pill, tab bar, sheet)
 * renders through this, reading all values from `theme.glass[variant]`.
 *
 * outer View (boxShadow, not clipped)
 *  └─ inner View (clipped, hairline border)
 *      ├─ blur (expo-blur on native, CSS backdrop-filter on web)
 *      ├─ fill gradient
 *      ├─ sheen gradients
 *      └─ children
 *
 * Reduce Transparency: `solidify` zeroes the blur and replaces fills/sheen,
 * so this component needs no special case.
 */
export default function GlassSurface({
  variant,
  radius,
  corners = 'all',
  pressed = false,
  style,
  contentStyle,
  children,
}: Props) {
  const { theme } = useTheme();
  const glass = theme.glass[variant];
  const blur = theme.blur[variant];
  const fill = pressed ? glass.pressedFill : glass.fill;
  const cornerStyle: ViewStyle =
    corners === 'top'
      ? { borderTopLeftRadius: radius, borderTopRightRadius: radius, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      : { borderRadius: radius };

  return (
    <View style={[cornerStyle, { boxShadow: glass.boxShadow }, style]}>
      <View
        style={[
          styles.clip,
          cornerStyle,
          { borderWidth: theme.size.border, borderColor: glass.border },
          contentStyle,
        ]}
      >
        {Platform.OS === 'web'
          ? blur.web > 0 && (
              <View
                style={[
                  styles.layer,
                  {
                    backdropFilter: `blur(${blur.web}px) saturate(${theme.saturate})`,
                    WebkitBackdropFilter: `blur(${blur.web}px) saturate(${theme.saturate})`,
                  } as ViewStyle,
                ]}
              />
            )
          : blur.native > 0 && <BlurView intensity={blur.native} tint={theme.mode} style={styles.layer} />}
        <LinearGradient colors={fill} {...gradientPoints(glass.angle)} style={styles.layer} />
        {glass.sheen.map((s) => (
          <LinearGradient
            key={s.angle}
            colors={[s.from, s.to, s.to]}
            locations={[0, s.end, 1]}
            {...gradientPoints(s.angle)}
            style={styles.layer}
          />
        ))}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  layer: { ...StyleSheet.absoluteFillObject, pointerEvents: 'none' },
});
