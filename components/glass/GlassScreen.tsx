import React from 'react';
import { ScrollView, ScrollViewProps, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../ui/theme/useTheme';
import GlassBackdrop from './GlassBackdrop';
import { useTabBarClearance } from './useTabBarClearance';

type Props = {
  header?: React.ReactNode;
  /** Scroll the header with the content (tab roots with large titles). Default: pinned above the scroll area. */
  headerScrolls?: boolean;
  children: React.ReactNode;
  /** Set false for screens that manage their own scrolling (virtualised lists). */
  scroll?: boolean;
  /** Fixed action bar above the tab bar (e.g. a primary CTA). */
  footer?: React.ReactNode;
  refreshControl?: ScrollViewProps['refreshControl'];
};

/**
 * The standard screen: safe area → glass backdrop → header → scroll content,
 * with bottom padding so the floating tab bar never covers the last row.
 */
export default function GlassScreen({
  header,
  headerScrolls = false,
  children,
  scroll = true,
  footer,
  refreshControl,
}: Props) {
  const { theme } = useTheme();
  const clearance = useTabBarClearance();
  const horizontal = { paddingHorizontal: theme.layout.screenPadding };

  return (
    <GlassBackdrop>
      <SafeAreaView edges={['top']} style={styles.fill}>
        {header && !headerScrolls ? <View style={horizontal}>{header}</View> : null}
        {scroll ? (
          <ScrollView
            style={styles.fill}
            contentContainerStyle={[
              horizontal,
              { paddingTop: theme.layout.screenPaddingTop, paddingBottom: footer ? theme.spacing.huge : clearance, gap: theme.layout.cardGap },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={refreshControl}
          >
            {header && headerScrolls ? header : null}
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, horizontal]}>{children}</View>
        )}
        {footer ? <View style={[horizontal, { paddingBottom: clearance }]}>{footer}</View> : null}
      </SafeAreaView>
    </GlassBackdrop>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
