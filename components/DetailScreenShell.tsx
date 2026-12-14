import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ScreenHeader from './ScreenHeader';
import GlassScreen from './glass/GlassScreen';
import GlassSheet from './glass/GlassSheet';
import { HelpContent } from '../screens/EditableCollectionScreen';
import { useTheme } from '../ui/theme/useTheme';
import IconButton from './IconButton';
import Divider from './Divider';

type Props = {
  title: string;
  totalText?: string;
  subtextMain?: string;
  subtextFootnote?: string;
  helpContent?: HelpContent;
  children: React.ReactNode;
};

/** Standard pushed detail screen: nav header (+ optional help sheet) over a scrolling glass screen. */
export default function DetailScreenShell({ title, helpContent, children }: Props) {
  const { theme } = useTheme();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const body = [theme.typography.bodySmall, { color: theme.colors.text.primary, marginBottom: theme.layout.inputPadding }];

  return (
    <GlassScreen
      header={
        <ScreenHeader
          title={title}
          rightAccessory={
            helpContent ? (
              <IconButton icon="help-circle-outline" size="md" variant="neutral" onPress={() => setIsHelpOpen(true)} accessibilityLabel="Help" />
            ) : undefined
          }
        />
      }
    >
      {children}

      {helpContent ? (
        <GlassSheet visible={isHelpOpen} onClose={() => setIsHelpOpen(false)} title={helpContent.title}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {helpContent.sections.map((section, sectionIdx) => (
              <View key={sectionIdx}>
                {sectionIdx > 0 && <Divider style={{ marginVertical: theme.spacing.xl }} />}
                {section.heading ? (
                  <Text style={[theme.typography.rowTitle, { color: theme.colors.text.primary, marginBottom: theme.spacing.sm }]}>{section.heading}</Text>
                ) : null}
                {section.paragraphs?.map((para, i) => (
                  <Text key={i} style={body}>{para}</Text>
                ))}
                {section.example ? (
                  <Text style={body}>
                    {section.example.text}
                    <Text style={theme.typography.rowTitle}>{section.example.boldValue}</Text>
                  </Text>
                ) : null}
                {section.bullets ? (
                  <View style={styles.bullets}>
                    {section.bullets.map((bullet, i) => (
                      <Text key={i} style={[theme.typography.bodySmall, { color: theme.colors.text.primary, marginBottom: theme.spacing.xs }]}>
                        • {bullet}
                      </Text>
                    ))}
                  </View>
                ) : null}
                {section.paragraphsAfter?.map((para, i) => (
                  <Text key={`after-${i}`} style={body}>{para}</Text>
                ))}
              </View>
            ))}
          </ScrollView>
        </GlassSheet>
      ) : null}
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  bullets: { marginVertical: 0 },
});
