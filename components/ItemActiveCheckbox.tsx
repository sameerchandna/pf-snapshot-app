/**
 * ItemActiveCheckbox - Active/inactive toggle checkbox for financial items.
 * 
 * Extracted from FinancialItemRow for reuse in new row architecture.
 * Preserves exact styling and hit area from original implementation.
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import Icon from './Icon';

type Props = {
  isActive: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

export default function ItemActiveCheckbox({
  isActive,
  onToggle,
  disabled = false,
}: Props) {
  const { theme } = useTheme();

  // Propagation guard: ensure checkbox press never triggers parent row press
  const handlePress = (e?: any) => {
    // Stop propagation if available (for web compatibility)
    if (e?.stopPropagation) {
      e.stopPropagation();
    }
    // Prevent default if available
    if (e?.preventDefault) {
      e.preventDefault();
    }
    onToggle();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={theme.size.hitSlop}
      style={({ pressed }) => [
        styles.checkbox,
        { width: theme.size.checkbox.box, height: theme.size.checkbox.box },
        { backgroundColor: pressed ? theme.colors.surface.secondary : 'transparent' },
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isActive }}
      accessibilityLabel={isActive ? 'Active' : 'Inactive'}
    >
      <View
        style={[
          styles.circle,
          {
            width: theme.size.checkbox.circle,
            height: theme.size.checkbox.circle,
            borderRadius: theme.size.checkbox.circle / 2,
            borderWidth: theme.size.border * 1.5,
            borderColor: isActive ? theme.colors.accent.strong : theme.colors.border.default,
            backgroundColor: isActive ? theme.colors.accent.strong : 'transparent',
          },
        ]}
      >
        {isActive ? <Icon name="checkmark" size="tiny" color={theme.colors.text.onInk} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  checkbox: { alignItems: 'center', justifyContent: 'center' },
  circle: { alignItems: 'center', justifyContent: 'center' },
});
