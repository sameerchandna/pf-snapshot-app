import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import type { Theme } from '../../ui/theme/theme';
import { spacing, layout, radius, typography } from '../../ui/theme/theme';
import { formatCurrencyCompact, formatCurrencyCompactSigned, formatCurrencyFull, formatCurrencyFullSigned } from '../../ui/formatters';
import { UI_TOLERANCE, ATTRIBUTION_TOLERANCE, AGE_COMPARISON_TOLERANCE } from '../../constants';
import Divider from '../Divider';
import type { Row } from './types';

export default function AttributionCard({ title, subtitle, education, rows, showScenario, showDelta }: { title: string; subtitle?: string; education: string; rows: Row[]; showScenario: boolean; showDelta: boolean }) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  return (
    <View style={[styles.attrCard, { backgroundColor: theme.colors.surface.secondary, borderColor: theme.colors.border.hairline }]}>
      <Text style={[styles.attrTitle, { color: theme.colors.text.primary }]}>{title}</Text>
      {subtitle ? <Text style={[styles.attrSubtitle, { color: theme.colors.text.secondary }]}>{subtitle}</Text> : null}
      {education ? <Text style={[styles.attrEducation, { color: theme.colors.text.muted }]}>{education}</Text> : null}
      {showScenario && rows.some(r => r.scenarioValueText) ? (
        <>
          <View style={styles.attrHeaderRow}>
            <View style={styles.attrHeaderSpacer} />
            <Text style={styles.attrHeaderLabel}>Baseline</Text>
            <Text style={styles.attrHeaderLabelScenario}>Scenario</Text>
            {showDelta ? <Text style={styles.attrHeaderLabelDelta}>Δ</Text> : null}
          </View>
          <Divider />
        </>
      ) : null}
      <View style={styles.attrRows}>
        {rows
          .map((r, index) => {
            const isUnchanged = showScenario && r.valuesDiffer === false;
            return (
              <View key={r.label}>
                <View style={[styles.attrRow, isUnchanged && styles.attrRowUnchanged]}>
                  <Text style={[styles.attrLabel, { color: theme.colors.text.legend }, isUnchanged && styles.attrLabelUnchanged]}>{r.label}</Text>
                  {showScenario && r.scenarioValueText ? (
                    <View style={styles.attrValuesRow}>
                      <Text style={[styles.attrValue, { color: theme.colors.text.primary }]}>{r.valueText}</Text>
                      <Text style={[
                        r.valuesDiffer ? [styles.attrValueScenario, { color: theme.colors.accent.strong }] : styles.attrValueScenarioUnchanged
                      ]}>{r.scenarioValueText}</Text>
                      {showDelta && r.deltaValueText ? (
                        <Text style={[styles.attrValueDelta, { color: theme.colors.text.muted }]}>{r.deltaValueText}</Text>
                      ) : null}
                    </View>
                  ) : (
                    <Text style={[styles.attrValue, { color: theme.colors.text.primary }]}>{r.valueText}</Text>
                  )}
                </View>
                {r.showDividerAfter ? (
                  <View style={{ marginTop: spacing.tiny, marginBottom: spacing.tiny }}>
                    <Divider />
                  </View>
                ) : null}
              </View>
            );
          })}
      </View>
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    attrCard: {
      borderWidth: theme.size.border,
      borderColor: theme.colors.border.hairline,
      borderRadius: theme.radius.large,
      padding: spacing.base,
    },
    attrTitle: {
      ...theme.typography.rowValue,
      color: theme.colors.text.primary,
      marginBottom: spacing.xs,
    },
    attrSubtitle: {
      ...theme.typography.cardLabel,
      color: theme.colors.text.secondary,
      marginBottom: spacing.sm,
    },
    attrEducation: {
      ...theme.typography.cardLabel,
      color: theme.colors.text.muted,
      marginBottom: layout.inputPadding,
    },
    attrHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: layout.inputPadding,
      marginBottom: spacing.sm,
      paddingBottom: spacing.zero,
      marginHorizontal: -spacing.base,
      paddingHorizontal: spacing.base,
    },
    attrHeaderSpacer: {
      flex: 1,
    },
    attrHeaderLabel: {
      ...theme.typography.cardLabel,
      color: theme.colors.text.muted,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.value,
    },
    attrHeaderLabelScenario: {
      ...theme.typography.cardLabel,
      color: theme.colors.accent.strong,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.value,
    },
    attrHeaderLabelDelta: {
      ...theme.typography.cardLabel,
      color: theme.colors.text.muted,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.delta,
    },
    attrRows: {
      gap: spacing.sm,
    },
    attrRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: layout.inputPadding,
    },
    attrRowUnchanged: {
      opacity: theme.opacity.subdued,
    },
    attrLabel: {
      flex: 1,
      ...theme.typography.input,
      color: theme.colors.text.legend,
    },
    attrLabelUnchanged: {
      color: theme.colors.text.muted,
    },
    attrValuesRow: {
      flexDirection: 'row',
      gap: spacing.base,
      alignItems: 'flex-start',
    },
    attrValue: {
      ...theme.typography.label,
      color: theme.colors.text.primary,
      textAlign: 'right',
    },
    attrValueScenario: {
      ...theme.typography.label,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.value,
    },
    attrValueScenarioUnchanged: {
      ...theme.typography.label,
      color: theme.colors.text.muted,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.value,
    },
    attrValueDelta: {
      ...theme.typography.label,
      color: theme.colors.text.muted,
      textAlign: 'right',
      minWidth: theme.size.attributionColumn.delta,
    },
  });
}
