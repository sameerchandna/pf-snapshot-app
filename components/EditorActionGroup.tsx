import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import IconButton from './IconButton';

type EditorActionGroupProps = {
  onSave: () => void;
  onCancel: () => void;
  editingItemId: string | null;
};

/** Save / cancel icon pair for inline editors (44pt hit targets). */
export default function EditorActionGroup({ onSave, onCancel, editingItemId }: EditorActionGroupProps) {
  const { theme } = useTheme();
  return (
    <View style={[styles.row, { gap: theme.spacing.xs }]}>
      <IconButton
        icon="checkmark"
        variant="primary"
        backgroundColor={theme.colors.surface.secondary}
        onPress={onSave}
        accessibilityLabel={editingItemId ? 'Save' : 'Add'}
      />
      <IconButton
        icon="close"
        backgroundColor={theme.colors.surface.secondary}
        onPress={onCancel}
        accessibilityLabel={editingItemId ? 'Cancel' : 'Clear'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
