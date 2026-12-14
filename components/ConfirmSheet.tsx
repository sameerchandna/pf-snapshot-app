import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassSheet from './glass/GlassSheet';
import Button from './Button';

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Confirmation dialog as a glass sheet (Cancel / confirm). */
export default function ConfirmSheet({
  visible,
  title,
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: Props) {
  const { theme } = useTheme();
  return (
    <GlassSheet visible={visible} onClose={onCancel} title={title}>
      <Text style={[theme.typography.body, { color: theme.colors.text.secondary, marginBottom: theme.layout.sectionGap }]}>{message}</Text>
      <View style={[styles.actions, { gap: theme.spacing.base }]}>
        <View style={styles.flex}>
          <Button variant="secondary" size="md" onPress={onCancel}>{cancelLabel}</Button>
        </View>
        <View style={styles.flex}>
          <Button variant="primary" size="md" onPress={onConfirm}>{confirmLabel}</Button>
        </View>
      </View>
    </GlassSheet>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  flex: { flex: 1 },
});
