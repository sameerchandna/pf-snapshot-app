import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../ui/theme/useTheme';

/** Distance from the screen bottom to the floating tab bar's bottom edge. */
export function useTabBarBottomOffset(): number {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, theme.layout.tabBarInset.bottom);
}

/** Bottom padding scroll content needs so the floating tab bar never covers the last row. */
export function useTabBarClearance(): number {
  const { theme } = useTheme();
  return useTabBarBottomOffset() + theme.size.tabBarHeight + theme.size.tabBarGap;
}
