import React from 'react';
import { Text, TextInputProps, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassField from './GlassField';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  helper?: string;
  invalid?: boolean;
};

/** Label (+ optional helper text) above a GlassField. */
export default function FormField({ label, helper, ...input }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>{label}</Text>
      {helper ? <Text style={[theme.typography.caption, { color: theme.colors.text.muted }]}>{helper}</Text> : null}
      <GlassField {...input} />
    </View>
  );
}
