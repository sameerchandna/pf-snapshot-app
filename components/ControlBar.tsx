import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import type { IconName } from './Icon';
import IconButton from './IconButton';
import GlassPill from './glass/GlassPill';

export type ControlBarPillItem = {
  type: 'pill';
  title: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  icon?: IconName;
  chevron?: 'down' | 'right'; // defaults to 'down'
  /** Raised glass, used for the primary selector (e.g. the age). */
  emphasis?: boolean;
};

export type ControlBarItemButton = {
  type: 'itemButton';
  title: string;
  subtitle?: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
};

export type ControlBarIconItem = {
  type: 'icon';
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  active?: boolean;
  variant?: 'default' | 'primary';
};

export type ControlBarLeftItem = ControlBarPillItem | ControlBarItemButton;
export type ControlBarRightItem = ControlBarPillItem | ControlBarIconItem;

type ControlBarProps = {
  /** Col 1 (left) — typically the scenario / item selector */
  col1?: ControlBarLeftItem;
  /** Col 2 (centre) — typically the age selector */
  col2?: ControlBarLeftItem;
  /** Col 3 (right) — typically settings / info actions */
  col3Items?: ControlBarRightItem[];
  containerStyle?: StyleProp<ViewStyle>;
};

/** Row of glass selector pills. Behaviour (onPress / active / disabled) is injected via props. */
export default function ControlBar({ col1, col2, col3Items = [], containerStyle }: ControlBarProps) {
  const { theme } = useTheme();

  const pill = (item: ControlBarPillItem | ControlBarItemButton, key: string) => {
    const isPill = item.type === 'pill';
    const chevron: IconName = isPill && item.chevron === 'right' ? 'chevron-forward' : 'chevron-down';
    return (
      <GlassPill
        key={key}
        label={item.title}
        icon={isPill ? item.icon : undefined}
        trailingIcon={chevron}
        selected={item.active || (isPill && item.emphasis)}
        disabled={item.disabled}
        onPress={item.onPress}
        accessibilityLabel={item.type === 'itemButton' && item.subtitle ? `${item.title}, ${item.subtitle}` : item.title}
      />
    );
  };

  return (
    <View style={[styles.row, { gap: theme.spacing.sm }, containerStyle]}>
      <View style={[styles.col, styles.start]}>{col1 && pill(col1, 'c1')}</View>
      <View style={[styles.col, styles.center]}>{col2 && pill(col2, 'c2')}</View>
      <View style={[styles.col, styles.end, { gap: theme.spacing.xs }]}>
        {col3Items.map((item, i) =>
          item.type === 'pill' ? (
            pill(item, `r${i}`)
          ) : (
            <IconButton
              key={`r${i}`}
              icon={item.icon}
              size="md"
              variant={item.active ? 'primary' : 'glass'}
              onPress={item.onPress}
              accessibilityLabel={item.accessibilityLabel}
            />
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  col: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  start: { justifyContent: 'flex-start' },
  center: { justifyContent: 'center' },
  end: { justifyContent: 'flex-end' },
});
