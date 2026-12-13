import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { spacing } from '../ui/spacing';
import { typography } from '../ui/theme/theme';
import { useScreenPalette } from '../ui/theme/palettes';
import { useTheme } from '../ui/theme/useTheme';
import Divider from './Divider';

type Props = {
  title: string;
  totalText?: string;
  subtitle?: string;
  subtitleFootnote?: string;
  rightAccessory?: React.ReactNode;
};

export default function ScreenHeader({ title, rightAccessory }: Props) {
  const palette = useScreenPalette();
  const { theme } = useTheme();
  return (
    <View>
      <View style={[styles.header, styles.safeHeader]}>
        <Text style={[styles.title, { color: theme.colors.text.primary }]}>{title}</Text>
        {rightAccessory ? (
          <View style={styles.rightAccessory}>{rightAccessory}</View>
        ) : (
          <View style={[styles.aiBadge, { backgroundColor: theme.colors.brand.tint, borderColor: theme.colors.border.subtle }]}>
            <Text style={[styles.aiBadgeText, { color: palette.accent }]}>AI</Text>
          </View>
        )}
      </View>
      <Divider variant="subtle" />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  safeHeader: {
    marginTop: Platform.OS === 'ios' ? 10 : 0,
  },
  title: {
    ...typography.header,
    flex: 1,
  },
  rightAccessory: {
    marginLeft: spacing.sm,
  },
  aiBadge: {
    marginLeft: spacing.sm,
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiBadgeText: {
    ...typography.label,
  },
});
