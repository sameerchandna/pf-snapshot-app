import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassCard from './glass/GlassCard';

type Props = {
  label: string;
  /** Usually a <MoneyText variant="medium" />. */
  value: React.ReactNode;
  note?: string;
  onPress?: () => void;
};

/** Compact glass tile: label, value, optional muted note ("was £1,000"). */
export default function StatTile({ label, value, note, onPress }: Props) {
  const { theme } = useTheme();
  return (
    <GlassCard padding="compact" onPress={onPress} accessibilityLabel={label} style={styles.tile}>
      <View style={{ gap: theme.spacing.tiny }}>
        <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>{label}</Text>
        {value}
        {note ? <Text style={[theme.typography.caption, { color: theme.colors.text.muted }]}>{note}</Text> : null}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1 },
});
