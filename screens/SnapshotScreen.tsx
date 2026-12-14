import React, { useState, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSnapshot } from '../context/SnapshotContext';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassPill from '../components/glass/GlassPill';
import ScreenHeader from '../components/ScreenHeader';
import SectionHeader from '../components/SectionHeader';
import MoneyText from '../components/MoneyText';
import ListRow from '../components/ListRow';
import IconTile from '../components/IconTile';
import IconButton from '../components/IconButton';
import Icon from '../components/Icon';
import Button from '../components/Button';
import Sparkline from '../components/charts/Sparkline';
import { ProportionBar, Legend } from '../components/ProportionBar';
import { selectSnapshotTotals, selectMonthlySurplusWithScenario } from '../engines/selectors';
import { formatCurrencyFull, formatCurrencyFullAlwaysSigned, formatCurrencyCompact, formatPercent } from '../ui/formatters';
import { getActiveScenario, getScenarios, getActiveScenarioId } from '../scenarioState';
import type { Scenario } from '../domain/scenario/types';
import { UI_TOLERANCE } from '../constants';
import { useBaselineProjection } from '../projection/useBaselineProjection';
import { useTheme } from '../ui/theme/useTheme';

/** Years of baseline projection shown in the Today sparkline. */
const SPARKLINE_YEARS = 10;
const MORNING_UNTIL_HOUR = 12;
const AFTERNOON_UNTIL_HOUR = 18;
const MAX_INITIALS = 2;

function greeting(now: Date): string {
  const hour = now.getHours();
  return hour < MORNING_UNTIL_HOUR ? 'Good morning' : hour < AFTERNOON_UNTIL_HOUR ? 'Good afternoon' : 'Good evening';
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export default function SnapshotScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { state, profilesState } = useSnapshot();
  const [activeScenario, setActiveScenario] = useState<Scenario | undefined>(undefined);
  const { series, interpretation } = useBaselineProjection();

  // Load active scenario whenever screen gains focus
  useFocusEffect(
    useCallback(() => {
      async function loadActiveScenario() {
        const scenarios = await getScenarios();
        const activeId = await getActiveScenarioId();
        setActiveScenario(getActiveScenario(scenarios, activeId));
      }
      loadActiveScenario();
    }, [])
  );

  const totals = selectSnapshotTotals(state);
  // Scenario-adjusted monthly surplus for display
  const monthlySurplusValue = selectMonthlySurplusWithScenario(state, activeScenario);

  const now = new Date();
  const profileName = profilesState?.profiles[profilesState.activeProfileId]?.meta.name?.trim() ?? '';
  const initials = initialsOf(profileName);
  const monthName = now.toLocaleDateString('en-GB', { month: 'long' });

  // Derived from the baseline projection — a forecast, not history.
  const sparkPoints = useMemo(
    () =>
      series
        .filter((p) => p.age <= state.projection.currentAge + SPARKLINE_YEARS)
        .map((p) => ({ x: p.age, y: p.netWorth })),
    [series, state.projection.currentAge],
  );

  const monthlyBuild = totals.assetContributions + totals.liabilityReduction;
  const leftOver = Math.max(0, monthlySurplusValue);

  // Insights (Snapshot-only): calm, observational, optional.
  const isMeaningful = (value: number): boolean => Math.abs(value) >= UI_TOLERANCE;
  const insights: string[] = (() => {
    const lines: string[] = [];
    const pctOfNetIncome = (amount: number): string | null =>
      totals.netIncome > UI_TOLERANCE
        ? `${formatPercent(Math.round((Math.abs(amount) / totals.netIncome) * 100), { decimals: 0 })} of net income`
        : null;
    const withPct = (text: string, amount: number) => {
      const pct = pctOfNetIncome(amount);
      return pct ? `${text} (${pct})` : text;
    };

    if (isMeaningful(totals.expenses)) {
      lines.push(withPct(`Expenses account for ${formatCurrencyFull(totals.expenses)} per month`, totals.expenses));
    }
    if (isMeaningful(monthlyBuild)) {
      lines.push(withPct(`${formatCurrencyFull(monthlyBuild)} per month goes to assets and debt reduction`, monthlyBuild));
    }
    if (isMeaningful(monthlySurplusValue)) {
      const amt = formatCurrencyFull(Math.abs(monthlySurplusValue));
      lines.push(
        withPct(
          monthlySurplusValue >= 0 ? `After all flows, ${amt} remains unallocated each month` : `After all flows, there is a ${amt} gap each month`,
          monthlySurplusValue,
        ),
      );
    }
    return lines;
  })();

  return (
    <GlassScreen
      headerScrolls
      header={
        <ScreenHeader
          variant="large"
          eyebrow={now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          title={profileName ? `${greeting(now)}, ${profileName}` : 'Today'}
          rightAccessory={
            <IconButton
              variant="glass"
              label={initials || undefined}
              icon={initials ? undefined : 'person-outline'}
              onPress={() => navigation.navigate('SettingsTab')}
              accessibilityLabel="Open settings"
            />
          }
        />
      }
    >
      {/* HERO: net worth + derived trend */}
      <View style={{ gap: theme.spacing.sm }}>
        <Pressable onPress={() => navigation.navigate('NetWorthDetail')} accessibilityRole="button" accessibilityLabel="Net worth details">
          <Text style={[theme.typography.rowTitle, { color: theme.colors.text.secondary }]}>Net worth</Text>
          <MoneyText value={totals.netWorth} variant="hero" />
        </Pressable>
        {monthlyBuild > UI_TOLERANCE ? (
          <GlassPill tone="positive" icon="caret-up" label={`${formatCurrencyFull(monthlyBuild)}/mo building wealth`} />
        ) : null}
        <Pressable
          onPress={() => navigation.navigate('ProjectionTab')}
          accessibilityRole="button"
          accessibilityLabel={`Net worth projection for the next ${SPARKLINE_YEARS} years`}
        >
          <Sparkline points={sparkPoints} />
          <Text style={[theme.typography.caption, styles.caption, { color: theme.colors.text.muted }]}>
            Projected · next {SPARKLINE_YEARS} years
          </Text>
        </Pressable>
      </View>

      {/* LEFT OVER */}
      <GlassCard>
        <SectionHeader variant="card" title={`Left over in ${monthName}`} right={`of ${formatCurrencyFull(totals.netIncome)} in`} />
        <View style={{ gap: theme.spacing.base }}>
          <MoneyText value={monthlySurplusValue} variant="large" sign="always" tone="auto" />
          <ProportionBar
            segments={[
              { value: totals.expenses, tone: 'seg0' },
              { value: totals.assetContributions, tone: 'seg1' },
              { value: totals.liabilityReduction, tone: 'seg2' },
              { value: leftOver, tone: 'positive' },
            ]}
          />
          <Legend
            items={[
              { label: 'Expenses', value: formatCurrencyFull(totals.expenses), tone: 'seg0', onPress: () => navigation.navigate('ExpensesDetail') },
              { label: 'Saving', value: formatCurrencyFull(totals.assetContributions), tone: 'seg1', onPress: () => navigation.navigate('AssetContributionDetail') },
              { label: 'Debt payments', value: formatCurrencyFull(totals.liabilityReduction), tone: 'seg2', onPress: () => navigation.navigate('LiabilityReductionDetail') },
              { label: monthlySurplusValue < 0 ? 'Shortfall' : 'Left over', value: formatCurrencyFull(monthlySurplusValue), tone: 'positive', onPress: () => navigation.navigate('MonthlySurplusDetail') },
            ]}
          />
        </View>
      </GlassCard>

      {/* INCOME */}
      <GlassCard padding="none">
        <View style={{ paddingHorizontal: theme.layout.cardPadding, paddingTop: theme.layout.cardPadding }}>
          <SectionHeader variant="card" title="Income" />
        </View>
        <View style={{ paddingHorizontal: theme.layout.cardPadding }}>
          <ListRow title="Gross income" value={formatCurrencyFullAlwaysSigned(totals.grossIncome)} chevron onPress={() => navigation.navigate('GrossIncomeDetail')} />
          <ListRow title="Pension" value={formatCurrencyFullAlwaysSigned(-totals.pension)} chevron onPress={() => navigation.navigate('PensionDetail')} />
          <ListRow title="Deductions" value={formatCurrencyFullAlwaysSigned(-totals.deductions)} chevron onPress={() => navigation.navigate('DeductionsDetail')} />
          <ListRow title="Net income" value={formatCurrencyFullAlwaysSigned(totals.netIncome)} chevron onPress={() => navigation.navigate('NetIncomeDetail')} />
          <ListRow title="Available cash" value={formatCurrencyFullAlwaysSigned(totals.availableCash)} chevron divider={false} onPress={() => navigation.navigate('AvailableCashDetail')} />
        </View>
      </GlassCard>

      {/* OWN / OWE */}
      <GlassCard>
        <View style={[styles.ownOwe, { gap: theme.spacing.xl }]}>
          <Pressable style={styles.half} onPress={() => navigation.navigate('AssetsDetail')} accessibilityRole="button" accessibilityLabel="Assets">
            <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>You own</Text>
            <MoneyText value={totals.assets} variant="medium" style={{ color: theme.colors.domain.asset }} />
          </Pressable>
          <Pressable style={[styles.half, styles.right]} onPress={() => navigation.navigate('LiabilitiesDetail')} accessibilityRole="button" accessibilityLabel="Liabilities">
            <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>You owe</Text>
            <MoneyText value={totals.liabilities} variant="medium" style={{ color: theme.colors.domain.liability }} />
          </Pressable>
        </View>
        <View style={{ marginTop: theme.spacing.base }}>
          <ProportionBar
            height="ratio"
            segments={[
              { value: totals.assets, tone: 'seg0' },
              { value: totals.liabilities, tone: 'track' },
            ]}
          />
        </View>
      </GlassCard>

      {/* FORECAST TEASER */}
      <GlassCard onPress={() => navigation.navigate('ProjectionTab')} accessibilityLabel="Open forecast">
        <View style={[styles.teaser, { gap: theme.spacing.base }]}>
          <IconTile icon="sunny-outline" tone="feature" />
          <View style={styles.half}>
            <Text style={[theme.typography.rowTitle, { color: theme.colors.text.primary }]}>
              Retirement at {interpretation.retirementAge}
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.text.secondary }]}>
              {formatCurrencyCompact(interpretation.netWorthAtRetirement)} projected · see your forecast
            </Text>
          </View>
          <Icon name="chevron-forward" size="base" color={theme.colors.text.muted} />
        </View>
      </GlassCard>

      {/* INSIGHTS */}
      {insights.length > 0 ? (
        <GlassCard>
          <SectionHeader variant="card" title="Insights" />
          <View style={{ gap: theme.spacing.xs }}>
            {insights.map((line, idx) => (
              <Text key={`${idx}-${line}`} style={[theme.typography.body, { color: theme.colors.text.legend }]}>
                • {line}
              </Text>
            ))}
          </View>
        </GlassCard>
      ) : null}

      <Button variant="secondary" size="md" onPress={() => navigation.navigate('Report')}>
        View full report
      </Button>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  caption: { textAlign: 'center' },
  ownOwe: { flexDirection: 'row' },
  half: { flex: 1 },
  right: { alignItems: 'flex-end' },
  teaser: { flexDirection: 'row', alignItems: 'center' },
});
