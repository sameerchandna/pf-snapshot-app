import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../ui/theme/useTheme';
import GlassSurface from './GlassSurface';
import { useTabBarBottomOffset } from './useTabBarClearance';

/** Floating glass tab bar. Icons and labels come from each tab's navigator options. */
export default function GlassTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { theme } = useTheme();
  const bottom = useTabBarBottomOffset();
  const { tabBarInset } = theme.layout;

  return (
    <View
      style={[
        styles.wrap,
        { left: tabBarInset.side, right: tabBarInset.side, bottom, zIndex: theme.zIndex.tabBar },
      ]}
    >
      <GlassSurface
        variant="tabBar"
        radius={theme.radius.pill}
        contentStyle={[styles.bar, { height: theme.size.tabBarHeight, padding: theme.spacing.xs }]}
      >
        <LinearGradient
          colors={theme.colors.highlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.highlight, { height: theme.size.hairline }]}
        />
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
          const color = focused ? theme.colors.accent.strong : theme.colors.text.muted;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };

          const tab = (
            <View style={[styles.tabInner, { gap: theme.spacing.hair }]}>
              {options.tabBarIcon?.({ focused, color, size: theme.size.icon.tab })}
              <Text style={[theme.typography.tabLabel, { color }]} numberOfLines={1}>
                {label}
              </Text>
            </View>
          );

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={styles.tab}
            >
              {focused ? (
                <GlassSurface
                  variant="tabActive"
                  radius={theme.radius.pill}
                  style={styles.fill}
                  contentStyle={[styles.fill, styles.tabInner]}
                >
                  {tab}
                </GlassSurface>
              ) : (
                tab
              )}
            </Pressable>
          );
        })}
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute' },
  bar: { flexDirection: 'row', alignItems: 'stretch' },
  highlight: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  tab: { flex: 1, alignItems: 'stretch', justifyContent: 'center' },
  tabInner: { alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1 },
});
