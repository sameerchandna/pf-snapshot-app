import React from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import IconButton from '../IconButton';
import Divider from '../Divider';
import { layout, spacing } from '../../ui/theme/theme';

type AddEntryVariant = 'icon' | 'row' | 'button';

type Props = {
  onPress: () => void;
  label?: string; // e.g., "+ Add new profile", "+ Add group"
  variant?: AddEntryVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * Canonical "add item" affordance component.
 * 
 * Emits intent only via onPress callback - no mutation logic.
 * 
 * Variants:
 * - icon: Header-style plus icon (matches CashflowCardWrapper pattern)
 * - row: Footer-style text row with border-top (matches Profiles/Scenarios pattern)
 * - button: Footer-style button with border (matches EditableCollectionScreen "Add group" pattern)
 * 
 * All variants use theme tokens exclusively and match existing visual patterns.
 */
export default function AddEntry({
  onPress,
  label = '+ Add',
  variant = 'row',
  disabled = false,
  style,
  accessibilityLabel,
}: Props) {
  const { theme } = useTheme();

  if (variant === 'icon') {
    // Header icon variant (matches CashflowCardWrapper)
    return (
      <IconButton
        icon="add-outline"
        size="md"
        variant="default"
        onPress={onPress}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel || 'Add'}
        style={[
          {
            alignSelf: 'center',
            transform: [{ translateY: -4 }],
          },
          style,
        ]}
      />
    );
  }

  if (variant === 'button') {
    // Button variant (matches EditableCollectionScreen "Add group")
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [
          {
            alignSelf: 'flex-start',
            paddingHorizontal: layout.buttonPaddingHorizontal,
            paddingVertical: spacing.md,
            borderWidth: theme.size.border,
            borderColor: theme.colors.border.default,
            borderRadius: theme.radius.medium,
            backgroundColor: pressed ? theme.colors.surface.secondary : 'transparent',
          },
          style,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        accessibilityState={{ disabled }}
      >
        <Text
          style={[
            theme.typography.button,
            { color: disabled ? theme.colors.text.disabled : theme.colors.text.secondary },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  // Row variant (default, matches Profiles/Scenarios pattern)
  return (
    <View style={{ marginTop: spacing.base }}>
      <Divider />
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          paddingHorizontal: layout.rowPaddingHorizontal,
          paddingVertical: layout.rowPaddingVertical,
          backgroundColor: pressed ? theme.colors.surface.secondary : 'transparent',
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled }}
    >
      <Text
        style={[
          theme.typography.rowValue,
          { color: disabled ? theme.colors.text.disabled : theme.colors.accent.strong },
        ]}
      >
        {label}
      </Text>
    </Pressable>
    </View>
  );
}
