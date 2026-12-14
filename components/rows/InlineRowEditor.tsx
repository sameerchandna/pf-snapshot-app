/**
 * InlineRowEditor - Stateless inline form component for editing a single collection item in-place.
 *
 * Renders a single-row editor: optional leading checkbox slot + name TextInput + amount TextInput + save/cancel.
 * All state lives in EditableCollectionScreen; this component is purely presentational.
 */

import React, { useRef, useEffect } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import GlassField from '../GlassField';
import EditorActionGroup from '../EditorActionGroup';
import Divider from '../Divider';
import { spacing, size } from '../../ui/theme/theme';


type InlineRowEditorProps = {
  draftName: string;
  draftAmount: string;
  errorMessage: string;
  onDraftNameChange: (value: string) => void;
  onDraftAmountChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  isLastInGroup: boolean;

  // Optional leading slot for active toggle (Expenses)
  leadingSlot?: React.ReactNode;

  // Optional replacement for the name TextInput (e.g. an asset picker)
  nameSlot?: React.ReactNode;
};

export default function InlineRowEditor({
  draftName,
  draftAmount,
  errorMessage,
  onDraftNameChange,
  onDraftAmountChange,
  onSave,
  onCancel,
  isLastInGroup,
  leadingSlot,
  nameSlot,
}: InlineRowEditorProps) {
  const { theme } = useTheme();
  const nameRef = useRef<TextInput>(null);

  useEffect(() => {
    // Auto-focus the name field when this row mounts (skip when nameSlot replaces the input)
    if (nameSlot) return;
    const t = setTimeout(() => nameRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const hasError = errorMessage.length > 0;

  return (
    <>
    <View style={styles.container}>
      {/* Inline error banner */}
      {hasError ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: theme.colors.negative.bg,
              borderColor: theme.colors.negative.border,
              borderRadius: theme.radius.small,
            },
          ]}
        >
          <Text style={[styles.errorText, theme.typography.caption, { color: theme.colors.negative.text }]}>
            {errorMessage}
          </Text>
        </View>
      ) : null}

      {/* Input row */}
      <View style={styles.inputRow}>
        {leadingSlot ? (
          <View style={styles.leadingSlot}>{leadingSlot}</View>
        ) : null}

        {/* Name input — or custom nameSlot replacement */}
        {nameSlot ? (
          <View style={styles.nameInputWrapper}>{nameSlot}</View>
        ) : (
          <GlassField
            ref={nameRef}
            style={styles.nameInputWrapper}
            value={draftName}
            onChangeText={onDraftNameChange}
            placeholder="Name"
            returnKeyType="next"
          />
        )}

        {/* Amount input */}
        <GlassField
          style={styles.amountInputWrapper}
          value={draftAmount}
          onChangeText={onDraftAmountChange}
          placeholder="0"
          keyboardType="numeric"
          returnKeyType="done"
          onSubmitEditing={onSave}
          autoFocus={!!nameSlot}
        />

        <EditorActionGroup onSave={onSave} onCancel={onCancel} editingItemId={null} />
      </View>
    </View>
    {!isLastInGroup && <Divider />}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
  },
  errorBanner: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
  },
  errorText: {
    // typography spread applied inline
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  leadingSlot: {
    marginRight: spacing.xs,
  },
  nameInputWrapper: {
    flex: 1,
  },
  amountInputWrapper: {
    width: size.field.amount,
  },
});
