/**
 * Interpretation card: three user-selectable KPI tiles, a merged headline and warnings.
 * The pencil opens a sheet to choose which 3 metrics to display.
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DetectedProblem } from '../projection/detectProblems';
import { useTheme } from '../ui/theme/useTheme';
import GlassCard from './glass/GlassCard';
import GlassSheet from './glass/GlassSheet';
import SectionHeader from './SectionHeader';
import StatTile from './StatTile';
import ListRow from './ListRow';
import IconButton from './IconButton';
import Icon from './Icon';
import Button from './Button';
import { formatCurrencyCompact } from '../ui/formatters';
import type { KpiData, KpiId, KpiDefinition } from '../domain/kpi/kpiDefinitions';
import { ALL_KPI_DEFINITIONS } from '../domain/kpi/kpiDefinitions';

// ─── Types ───────────────────────────────────────────────────────────────────

interface InterpretationCardProps {
  kpiData: KpiData;
  selectedKpiIds: KpiId[];
  onSaveKpis: (ids: KpiId[]) => void;
  /** Whether liabilities exist (used to contextualise headline) */
  hasLiabilities: boolean;
  /** Detected problems from Phase 13 back-solve engine */
  detectedProblems?: DetectedProblem[];
  /** Called when the user taps "What are my options to fix these?" */
  onShowOptions?: () => void;
}

// ─── Warning paragraph ───────────────────────────────────────────────────────

function buildWarningParagraph(kpiData: KpiData): string | null {
  const { monthlySurplus, monthlyExpenses, liquidAssets, currentAge, endAge, retirementAge, bridgeGap, interpretation } = kpiData;

  const hasSurplusDeficit = monthlySurplus < 0;
  const hasBridgeGap = bridgeGap != null;
  const hasLongevityGap = interpretation.depletionAge != null && interpretation.depletionAge < endAge;

  if (!hasSurplusDeficit && !hasBridgeGap && !hasLongevityGap) return null;

  const sentences: string[] = [];

  if (hasSurplusDeficit) {
    sentences.push(`Your expenses are more than your income by ${formatCurrencyCompact(Math.abs(monthlySurplus))} a month.`);
  }

  if ((hasSurplusDeficit || hasBridgeGap) && monthlyExpenses > 0 && liquidAssets > 0) {
    const runwayYears = liquidAssets / (monthlyExpenses * 12);
    const runwayAge = Math.round(currentAge + runwayYears);
    const runwayText = runwayYears < 1
      ? `${Math.round(runwayYears * 12)} months`
      : `${runwayYears.toFixed(1)} years`;
    sentences.push(`If your income was to suddenly stop today, your accessible savings may support you for about ${runwayText} — until around age ${runwayAge}.`);
  }

  if (hasBridgeGap) {
    const gapYears = Math.round(bridgeGap!.toAge - bridgeGap!.fromAge);
    sentences.push(`If you plan to retire at ${Math.round(retirementAge)}, your ${bridgeGap!.assetName} won't kick in until age ${Math.round(bridgeGap!.toAge)}, so you may have a ${gapYears}-year gap to bridge.`);
  }

  if (hasLongevityGap) {
    const depletionAge = Math.round(interpretation.depletionAge!);
    const gap = Math.round(endAge - interpretation.depletionAge!);
    const annualExpenses = formatCurrencyCompact(monthlyExpenses * 12);
    const opener = hasBridgeGap ? 'And even after that,' : `At your current pace of expenses of ${annualExpenses}/yr,`;
    sentences.push(`${opener} your total savings may only last to around age ${depletionAge} — ${gap} years short of your plan end at ${Math.round(endAge)}.`);
  }

  return `Be careful...! ${sentences.join(' ')}`;
}

// ─── KPI picker sheet ─────────────────────────────────────────────────────────

interface KpiPickerProps {
  visible: boolean;
  currentSelection: KpiId[];
  onSave: (ids: KpiId[]) => void;
  onDismiss: () => void;
}

const MAX_KPIS = 3;

function KpiPicker({ visible, currentSelection, onSave, onDismiss }: KpiPickerProps) {
  const { theme } = useTheme();
  const [draft, setDraft] = useState<KpiId[]>(currentSelection);

  React.useEffect(() => {
    if (visible) setDraft(currentSelection);
  }, [visible, currentSelection]);

  const toggle = (id: KpiId) =>
    setDraft(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= MAX_KPIS) return prev;
      return [...prev, id];
    });

  return (
    <GlassSheet visible={visible} onClose={onDismiss} title="Choose metrics">
      <Text style={[theme.typography.caption, { color: theme.colors.text.muted, marginBottom: theme.spacing.sm }]}>
        Pick exactly {MAX_KPIS} to display
      </Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {ALL_KPI_DEFINITIONS.map((def, index) => {
          const isSelected = draft.includes(def.id);
          const isDisabled = !isSelected && draft.length >= MAX_KPIS;
          return (
            <ListRow
              key={def.id}
              leading={<Icon name={def.icon} size="medium" color={theme.colors.accent.strong} />}
              title={def.label}
              subtitle={def.description}
              value={
                <Icon
                  name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                  size="large"
                  color={isSelected ? theme.colors.accent.strong : theme.colors.border.default}
                />
              }
              disabled={isDisabled}
              divider={index < ALL_KPI_DEFINITIONS.length - 1}
              onPress={() => toggle(def.id)}
            />
          );
        })}
      </ScrollView>
      <View style={{ paddingTop: theme.spacing.base }}>
        <Button variant="primary" size="md" onPress={() => { onSave(draft); onDismiss(); }} disabled={draft.length !== MAX_KPIS}>
          Save
        </Button>
      </View>
    </GlassSheet>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function InterpretationCard({
  kpiData,
  selectedKpiIds,
  onSaveKpis,
  detectedProblems: _detectedProblems,
  onShowOptions,
}: InterpretationCardProps) {
  const { theme } = useTheme();
  const [pickerVisible, setPickerVisible] = useState(false);

  const warningParagraph = buildWarningParagraph(kpiData);
  const selectedDefinitions = selectedKpiIds
    .map(id => ALL_KPI_DEFINITIONS.find(d => d.id === id))
    .filter((d): d is KpiDefinition => d != null);

  return (
    <>
      <GlassCard>
        <SectionHeader
          variant="card"
          title="Your key takeaways"
          right={
            <IconButton
              icon="create-outline"
              size="sm"
              onPress={() => setPickerVisible(true)}
              accessibilityLabel="Edit metrics"
            />
          }
        />
        <View style={[styles.tiles, { gap: theme.spacing.sm }]}>
          {selectedDefinitions.map(def => (
            <StatTile
              key={def.id}
              label={def.label}
              value={
                <Text style={[theme.typography.valueMedium, { color: theme.colors.accent.strong }]} numberOfLines={1} adjustsFontSizeToFit>
                  {def.compute(kpiData) ?? '—'}
                </Text>
              }
            />
          ))}
        </View>

        <Text style={[theme.typography.body, { color: theme.colors.text.secondary, marginTop: theme.spacing.base }]}>
          {kpiData.interpretation.headline}
        </Text>

        {warningParagraph != null && (
          <Text style={[theme.typography.body, { color: theme.colors.warning.text, marginTop: theme.spacing.sm }]}>
            {warningParagraph}
          </Text>
        )}

        {warningParagraph != null && onShowOptions != null && (
          <View style={{ marginTop: theme.spacing.sm }}>
            <Button variant="secondary" size="md" onPress={onShowOptions}>
              What are my options to fix these?
            </Button>
          </View>
        )}
      </GlassCard>

      <KpiPicker
        visible={pickerVisible}
        currentSelection={selectedKpiIds}
        onSave={onSaveKpis}
        onDismiss={() => setPickerVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row' },
});
