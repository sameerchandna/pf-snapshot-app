import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../ui/theme/useTheme';
import IconButton from './IconButton';

type Props = {
  /** `large`: tab-root title block. `nav`: pushed screen with glass back button. */
  variant?: 'large' | 'nav';
  title: string;
  eyebrow?: string;
  subtitle?: string;
  /** Defaults to navigation.goBack when the stack can go back. */
  onBack?: () => void;
  rightAccessory?: React.ReactNode;
};

export default function ScreenHeader({ variant = 'nav', title, eyebrow, subtitle, onBack, rightAccessory }: Props) {
  const { theme } = useTheme();
  const navigation = useNavigation();

  if (variant === 'large') {
    return (
      <View style={[styles.row, { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.base }]}>
        <View style={styles.flex}>
          {eyebrow ? <Text style={[theme.typography.eyebrow, { color: theme.colors.text.secondary }]}>{eyebrow}</Text> : null}
          <Text style={[theme.typography.title, { color: theme.colors.text.hero }]} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text style={[theme.typography.body, { color: theme.colors.text.secondary, marginTop: theme.spacing.tiny }]}>{subtitle}</Text>
          ) : null}
        </View>
        {rightAccessory}
      </View>
    );
  }

  const handleBack = onBack ?? (navigation.canGoBack() ? () => navigation.goBack() : undefined);

  return (
    <View style={[styles.row, { gap: theme.spacing.sm, paddingVertical: theme.spacing.sm }]}>
      {handleBack ? <IconButton variant="glass" icon="chevron-back" onPress={handleBack} accessibilityLabel="Back" /> : null}
      <View style={styles.flex}>
        <Text style={[theme.typography.navTitle, { color: theme.colors.text.primary }]} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[theme.typography.caption, { color: theme.colors.text.secondary }]}>{subtitle}</Text> : null}
      </View>
      {rightAccessory}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
