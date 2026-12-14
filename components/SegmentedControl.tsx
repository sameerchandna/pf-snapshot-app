import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassSurface from './glass/GlassSurface';

type Props = {
  values: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  style?: StyleProp<ViewStyle>;
};

/** Segmented control: neutral track with a raised glass thumb behind the selected segment. */
export default function SegmentedControl({ values, selectedIndex, onChange, style }: Props) {
  const { theme } = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.track,
        {
          backgroundColor: theme.colors.surface.secondary,
          borderRadius: theme.radius.pill,
          padding: theme.spacing.tiny,
        },
        style,
      ]}
    >
      {values.map((value, index) => {
        const selected = index === selectedIndex;
        const label = (
          <Text style={[theme.typography.pill, styles.label, { color: selected ? theme.colors.text.primary : theme.colors.text.muted }]} numberOfLines={1}>
            {value}
          </Text>
        );
        return (
          <Pressable
            key={value}
            onPress={() => onChange(index)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.segment}
          >
            {selected ? (
              <GlassSurface
                variant="tabActive"
                radius={theme.radius.pill}
                contentStyle={{ paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.xs }}
              >
                {label}
              </GlassSurface>
            ) : (
              <View style={{ paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.xs }}>{label}</View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', alignItems: 'center' },
  segment: { flex: 1 },
  label: { textAlign: 'center' },
});
