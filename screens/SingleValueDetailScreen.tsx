import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import { useTheme } from '../ui/theme/useTheme';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassField from '../components/GlassField';
import ErrorBanner from '../components/ErrorBanner';
import Button from '../components/Button';

type Props = {
  title: string;
  label: string;
  value: number;
  prefix: string;
  onSave: (value: number) => void;
  maxValue?: number;
  validate?: (nextValue: number) => string | null;
};

export default function SingleValueDetailScreen({
  title,
  label,
  value,
  prefix,
  onSave,
  maxValue,
  validate,
}: Props) {
  const { theme } = useTheme();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<string>(value.toString());
  const [errorMessage, setErrorMessage] = useState<string>('');

  const formattedValue: string = useMemo(() => {
    return `${prefix}${value.toLocaleString('en-GB')}`;
  }, [prefix, value]);

  const helperText: string = useMemo(() => {
    return isEditing ? 'Edit value (numbers only)' : 'Tap to edit';
  }, [isEditing]);

  const canEdit: boolean = true;
  const hasError: boolean = errorMessage.length > 0;

  const startEdit = () => {
    setDraft(value.toString());
    setErrorMessage('');
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(value.toString());
    setErrorMessage('');
    setIsEditing(false);
  };

  const save = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setErrorMessage('Please enter a valid number.');
      return;
    }

    if (parsed < 0) {
      setErrorMessage('This value cannot be negative. Enter a number greater than or equal to 0.');
      return;
    }

    if (typeof maxValue === 'number' && parsed > maxValue) {
      setErrorMessage(`That value is too large. Max allowed is ${maxValue.toLocaleString('en-GB')}.`);
      return;
    }

    if (validate) {
      const customError = validate(parsed);
      if (customError) {
        setErrorMessage(customError);
        return;
      }
    }

    setErrorMessage('');
    onSave(parsed);
    setIsEditing(false);
  };

  return (
    <GlassScreen header={<ScreenHeader title={title} />}>
      <GlassCard>
        <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary, marginBottom: theme.spacing.xs }]}>{label}</Text>
        {isEditing ? (
          <View style={{ gap: theme.spacing.sm }}>
            {hasError ? <ErrorBanner title="Can't save" message={errorMessage} /> : null}
            <GlassField value={draft} onChangeText={setDraft} keyboardType="numeric" autoFocus={true} invalid={hasError} />
            <View style={[styles.actionsRow, { gap: theme.spacing.sm }]}>
              <Button variant="secondary" size="md" onPress={cancelEdit}>Cancel</Button>
              <Button variant="primary" size="md" onPress={save}>Save</Button>
            </View>
          </View>
        ) : (
          <Pressable disabled={!canEdit} onPress={startEdit} style={{ paddingVertical: theme.spacing.sm }}>
            <Text style={[theme.typography.valueMedium, { color: theme.colors.text.primary }]}>{formattedValue}</Text>
            <Text style={[theme.typography.body, { color: theme.colors.text.muted, marginTop: theme.spacing.tiny }]}>{helperText}</Text>
          </Pressable>
        )}
      </GlassCard>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end' },
});
