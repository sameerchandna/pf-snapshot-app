import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import { spacing } from '../ui/spacing';
import { radius, typography } from '../ui/theme/theme';

type Props = {
  values: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Segmented control — neutral track with a white pill behind the selected
 * segment (Urban Slate). Previously rendered inside a hand-drawn wobbly card;
 * the API is unchanged.
 */
export default function SketchSegmentedControl({ values, selectedIndex, onChange, style }: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.track,
        { backgroundColor: theme.colors.bg.subtle, borderColor: theme.colors.border.subtle },
        style,
      ]}
    >
      {values.map((value, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Pressable
            key={value}
            onPress={() => onChange(index)}
            style={[
              styles.segment,
              isSelected && [
                styles.segmentSelected,
                { backgroundColor: theme.colors.bg.card },
                theme.shadows.small,
              ],
            ]}
          >
            <Text
              style={[
                typography.body,
                {
                  color: isSelected ? theme.colors.text.primary : theme.colors.text.muted,
                  fontWeight: isSelected ? '600' : '400',
                  textAlign: 'center',
                },
              ]}
            >
              {value}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.large,
    padding: spacing.tiny,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.base,
  },
  segmentSelected: {
    // Shadow + background applied inline via theme
  },
});
