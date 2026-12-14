import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../ui/theme/useTheme';
import GlassSurface from './GlassSurface';

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
};

/**
 * Bottom sheet: scrim + glass surface with a grabber. Replaces every
 * hand-rolled bottom-sheet modal. Content is responsible for its own scrolling;
 * the sheet caps its height and lets content shrink.
 */
export default function GlassSheet({ visible, onClose, title, children }: Props) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.fill, { zIndex: theme.zIndex.sheet }]}>
        <Pressable
          style={[styles.fill, { backgroundColor: theme.colors.overlay.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <GlassSurface
          variant="sheet"
          radius={theme.radius.sheet}
          corners="top"
          style={[styles.sheet, { maxHeight: height * theme.size.sheetMaxHeightRatio }]}
          contentStyle={[
            styles.content,
            { paddingHorizontal: theme.layout.modalPadding, paddingTop: theme.spacing.sm, paddingBottom: insets.bottom + theme.layout.modalPaddingBottom },
          ]}
        >
          <View
            style={[
              styles.grabber,
              {
                width: theme.size.sheetGrabber.width,
                height: theme.size.sheetGrabber.height,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.colors.track,
                marginBottom: theme.layout.modalTitleBottom,
              },
            ]}
          />
          {title ? (
            <Text style={[theme.typography.navTitle, { color: theme.colors.text.primary, marginBottom: theme.layout.modalTitleBottom }]}>
              {title}
            </Text>
          ) : null}
          <View style={styles.body}>{children}</View>
        </GlassSurface>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  content: { flexShrink: 1 },
  grabber: { alignSelf: 'center' },
  body: { flexShrink: 1 },
});
