import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import Icon, { type IconName } from './Icon';

type SwipeActionVariant = 'edit' | 'delete' | 'rename' | 'reset';

type Props = {
  variant: SwipeActionVariant;
  onPress: () => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
};

const ICONS: Record<SwipeActionVariant, IconName> = {
  edit: 'create-outline',
  rename: 'create-outline',
  delete: 'trash-outline',
  reset: 'refresh-outline',
};

/** Full-height swipe-to-reveal action. Fill and icon colours come from `colors.swipe`; pressed = darker fill. */
export default function SwipeAction({ variant, onPress, accessibilityLabel, style }: Props) {
  const { theme } = useTheme();
  const tone = variant === 'delete' ? theme.colors.swipe.delete : theme.colors.swipe.edit;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.container,
        { width: theme.size.swipeAction, backgroundColor: pressed ? tone.pressedBg : tone.bg },
        style,
      ]}
    >
      <Icon name={ICONS[variant]} size="medium" color={tone.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center', alignSelf: 'stretch' },
});
