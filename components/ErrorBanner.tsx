import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';

type Props = { message: string; title?: string };

/** Inline validation error: negative tint, optional bold title. */
export default function ErrorBanner({ message, title }: Props) {
  const { theme } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={{
        backgroundColor: theme.colors.negative.bg,
        borderColor: theme.colors.negative.border,
        borderWidth: theme.size.border,
        borderRadius: theme.radius.medium,
        padding: theme.layout.inputPadding,
        marginBottom: theme.spacing.sm,
        gap: theme.spacing.tiny,
      }}
    >
      {title ? <Text style={[theme.typography.label, { color: theme.colors.negative.text }]}>{title}</Text> : null}
      <Text style={[theme.typography.body, { color: theme.colors.negative.text }]}>{message}</Text>
    </View>
  );
}
