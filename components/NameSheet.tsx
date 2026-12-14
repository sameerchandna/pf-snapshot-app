import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassSheet from './glass/GlassSheet';
import GlassField from './GlassField';
import Button from './Button';

type Props = {
  visible: boolean;
  title: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  confirmLabel?: string;
  maxLength?: number;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Single text prompt in a glass sheet (rename / create). Confirm is disabled while the value is blank. */
export default function NameSheet({
  visible,
  title,
  value,
  onChangeText,
  placeholder = 'Name',
  confirmLabel = 'Save',
  maxLength,
  onConfirm,
  onCancel,
}: Props) {
  const { theme } = useTheme();
  return (
    <GlassSheet visible={visible} onClose={onCancel} title={title}>
      <GlassField value={value} onChangeText={onChangeText} placeholder={placeholder} autoFocus maxLength={maxLength} onSubmitEditing={onConfirm} />
      <View style={[styles.actions, { gap: theme.spacing.base, marginTop: theme.layout.sectionGap }]}>
        <View style={styles.flex}>
          <Button variant="secondary" size="md" onPress={onCancel}>Cancel</Button>
        </View>
        <View style={styles.flex}>
          <Button variant="primary" size="md" disabled={!value.trim()} onPress={onConfirm}>{confirmLabel}</Button>
        </View>
      </View>
    </GlassSheet>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  flex: { flex: 1 },
});
