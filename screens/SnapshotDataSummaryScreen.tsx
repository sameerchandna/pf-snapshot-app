import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassPill from '../components/glass/GlassPill';
import SectionHeader from '../components/SectionHeader';
import { useSnapshot } from '../context/SnapshotContext';
import { initLoan, stepLoanMonth } from '../engines/loanEngine';
import { formatCurrencyFull, formatPercent } from '../ui/formatters';
import { selectSnapshotTotals, selectLoanDerivedRows } from '../engines/selectors';
import type { AssetItem } from '../types';
import { computeProjectionSummary, computeProjectionSeries, type ProjectionEngineInputs } from '../engines/projectionEngine';
import { computeA3Attribution } from '../engines/computeA3Attribution';
import { serializeDebugState } from '../debug/serializeDebugState';
import { useTheme } from '../ui/theme/useTheme';
import Divider from '../components/Divider';

function formatLiquidity(asset: AssetItem): string {
  if (!asset.availability) return 'immediate';
  return asset.availability.type;
}

function formatSnapshotDate(): string {
  return new Date().toISOString().split('T')[0];
}

export default function SnapshotDataSummaryScreen() {
  const { theme } = useTheme();
  const { state, isSwitching } = useSnapshot();
  const [showCopiedFeedback, setShowCopiedFeedback] = useState(false);

  const totals = useMemo(() => selectSnapshotTotals(state), [state]);
  const loanDerivedRows = useMemo(() => selectLoanDerivedRows(state), [state]);

  // Calculate monthly contribution per asset
  const assetContributionsMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const contrib of state.assetContributions) {
      map.set(contrib.assetId, contrib.amountMonthly);
    }
    return map;
  }, [state.assetContributions]);

  // Calculate loan derived values
  const loanDerived = useMemo(() => {
    const derived = new Map<
      string,
      {
        monthlyPayment: number;
        monthlyInterest: number;
        monthlyPrincipal: number;
      }
    >();

    for (const liability of state.liabilities) {
      if (liability.kind !== 'loan') continue;
      if (
        typeof liability.annualInterestRatePct !== 'number' ||
        !Number.isFinite(liability.annualInterestRatePct) ||
        typeof liability.remainingTermYears !== 'number' ||
        !Number.isFinite(liability.remainingTermYears)
      ) {
        continue;
      }

      const init = initLoan({
        balance: liability.balance,
        annualInterestRatePct: liability.annualInterestRatePct,
        remainingTermYears: liability.remainingTermYears,
      });
      const month1 = stepLoanMonth({
        balance: liability.balance,
        monthlyPayment: init.monthlyPayment,
        monthlyRate: init.monthlyRate,
      });

      derived.set(liability.id, {
        monthlyPayment: init.monthlyPayment,
        monthlyInterest: month1.interest,
        monthlyPrincipal: month1.principal,
      });
    }

    return derived;
  }, [state.liabilities]);

  // Generate text content for copying
  const generateTextContent = useMemo(() => {
    const lines: string[] = [];

    // Section 1: Meta
    lines.push('Section 1: Meta');
    lines.push(`Current age: ${state.projection.currentAge}`);
    lines.push(`Snapshot date: ${formatSnapshotDate()}`);
    lines.push('');

    // Section 2: Assets
    lines.push('Section 2: Assets');
    if (state.assets.length === 0) {
      lines.push('(no assets)');
    } else {
      for (const asset of state.assets) {
        const monthlyContribution = assetContributionsMap.get(asset.id) ?? 0;
        lines.push(`Asset ID: ${asset.id}`);
        lines.push(`Name: ${asset.name}`);
        lines.push(`Balance: ${formatCurrencyFull(asset.balance)}`);
        lines.push(`Growth rate: ${formatPercent(asset.annualGrowthRatePct, { decimals: 2 })} per year`);
        lines.push(`Liquidity: ${formatLiquidity(asset)}`);
        lines.push(`Monthly contribution: ${formatCurrencyFull(monthlyContribution)}`);
        lines.push('');
      }
    }
    lines.push('');

    // Section 3: Liabilities / Loans
    lines.push('Section 3: Liabilities / Loans');
    if (state.liabilities.length === 0) {
      lines.push('(no liabilities)');
    } else {
      for (const liability of state.liabilities) {
        const derived = loanDerived.get(liability.id);
        const isLoan = liability.kind === 'loan';
        lines.push(`Loan ID: ${liability.id}`);
        lines.push(`Name: ${liability.name}`);
        lines.push(`Outstanding balance: ${formatCurrencyFull(liability.balance)}`);
        lines.push(`Interest rate: ${formatPercent(liability.annualInterestRatePct, { decimals: 2 })} per year`);
        if (isLoan && typeof liability.remainingTermYears === 'number') {
          lines.push(`Remaining term: ${liability.remainingTermYears} years`);
          lines.push('Loan start date: null');
          if (derived) {
            lines.push('Derived (monthly):');
            lines.push(`- Monthly payment: ${formatCurrencyFull(derived.monthlyPayment)}`);
            lines.push(`- Monthly interest (initial): ${formatCurrencyFull(derived.monthlyInterest)}`);
            lines.push(`- Monthly principal (initial): ${formatCurrencyFull(derived.monthlyPrincipal)}`);
          }
        }
        lines.push('');
      }
    }
    lines.push('');

    // Section 4: Snapshot Cash Flow
    lines.push('Section 4: Snapshot Cash Flow (Monthly Inputs)');
    lines.push(`Gross income: ${formatCurrencyFull(totals.grossIncome)}`);
    lines.push(`Pension deduction: ${formatCurrencyFull(totals.pension)}`);
    lines.push(`Other deductions: ${formatCurrencyFull(totals.deductions)}`);
    lines.push(`Net income: ${formatCurrencyFull(totals.netIncome)}`);
    lines.push(`Expenses: ${formatCurrencyFull(totals.expenses)}`);
    lines.push(`Available cash: ${formatCurrencyFull(totals.availableCash)}`);
    lines.push(`Asset contributions: ${formatCurrencyFull(totals.assetContributions)}`);
    lines.push(`Debt repayment: ${formatCurrencyFull(totals.liabilityReduction)}`);
    lines.push(`Monthly surplus: ${formatCurrencyFull(totals.monthlySurplus)}`);

    return lines.join('\n');
  }, [state, totals, assetContributionsMap, loanDerived]);

  const handleCopyAll = async () => {
    try {
      await Clipboard.setStringAsync(generateTextContent);
      setShowCopiedFeedback(true);
      setTimeout(() => setShowCopiedFeedback(false), 2000);
    } catch (error) {
      Alert.alert('Error', 'Failed to copy to clipboard');
    }
  };

  // Dev-only: Export debug JSON
  const handleExportDebugJSON = async () => {
    if (!__DEV__) return;

    // Gate: Prevent attribution computation during profile/mode switches
    if (isSwitching) {
      Alert.alert('Export Disabled', 'Cannot export debug data while switching profiles or modes.');
      return;
    }

    try {
      // Build projection inputs (baseline)
      const baselineProjectionInputs: ProjectionEngineInputs = {
        assetsToday: state.assets.map(a => ({
          id: a.id,
          name: a.name,
          balance: Number.isFinite(a.balance) ? Math.max(0, a.balance) : 0,
          annualGrowthRatePct: typeof a.annualGrowthRatePct === 'number' && Number.isFinite(a.annualGrowthRatePct) ? a.annualGrowthRatePct : undefined,
        })),
        liabilitiesToday: state.liabilities.map(l => ({
          id: l.id,
          name: l.name,
          balance: Number.isFinite(l.balance) ? Math.max(0, l.balance) : 0,
          annualInterestRatePct: typeof l.annualInterestRatePct === 'number' && Number.isFinite(l.annualInterestRatePct) ? l.annualInterestRatePct : undefined,
          kind: l.kind,
          remainingTermYears: typeof l.remainingTermYears === 'number' && Number.isFinite(l.remainingTermYears) ? l.remainingTermYears : undefined,
        })),
        currentAge: state.projection.currentAge,
        endAge: state.projection.endAge,
        retirementAge: state.projection.retirementAge,
        inflationRatePct: state.projection.inflationPct,
        assetContributionsMonthly: state.assetContributions.map(c => ({
          assetId: c.assetId,
          amountMonthly: Number.isFinite(c.amountMonthly) ? Math.max(0, c.amountMonthly) : 0,
        })),
        monthlyDebtReduction: state.projection.monthlyDebtReduction,
      };

      // Compute projection results
      const baselineSummary = computeProjectionSummary(baselineProjectionInputs);
      const baselineSeries = computeProjectionSeries(baselineProjectionInputs);
      const baselineA3 = computeA3Attribution({
        snapshot: state,
        projectionSeries: baselineSeries,
        projectionSummary: baselineSummary,
        projectionInputs: baselineProjectionInputs, // Use actual simulation inputs to match summary contributions
      });

      // Build debug payload
      const payload = {
        snapshot: {
          state,
          computed: totals,
          loanDerived: loanDerivedRows,
        },
        projection: {
          settings: state.projection,
          selectedAge: state.projection.endAge, // Default to end age
          summary: baselineSummary,
          series: baselineSeries,
        },
        scenario: undefined, // Scenario state is only available in ProjectionResultsScreen
        attribution: {
          baseline: baselineA3,
          scenario: undefined,
        },
        checks: undefined,
      };

      const jsonString = serializeDebugState(payload);
      await Clipboard.setStringAsync(jsonString);
      Alert.alert('Debug Export', 'Copied debug JSON to clipboard');
    } catch (error) {
      console.error('Debug export error:', error);
      Alert.alert('Error', `Failed to export debug JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const mono = [theme.typography.body, { color: theme.colors.text.legend }];

  return (
    <GlassScreen
      header={
        <ScreenHeader
          title="Snapshot Data Summary"
          rightAccessory={
            <View style={[styles.actions, { gap: theme.spacing.sm }]}>
              {__DEV__ && <GlassPill label="Debug JSON" size="sm" tone="accent" onPress={handleExportDebugJSON} accessibilityLabel="Export debug JSON" />}
              <GlassPill label={showCopiedFeedback ? 'Copied' : 'Copy all'} size="sm" tone={showCopiedFeedback ? 'positive' : 'neutral'} onPress={handleCopyAll} />
            </View>
          }
        />
      }
    >
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        {/* Section 1: Meta */}
        <GlassCard>
          <SectionHeader variant="card" title="Section 1: Meta" />
          <Text style={[mono]}>Current age: {state.projection.currentAge}</Text>
          <Text style={[mono]}>Snapshot date: {formatSnapshotDate()}</Text>
        </GlassCard>

        {/* Section 2: Assets */}
        <GlassCard>
          <SectionHeader variant="card" title="Section 2: Assets" />
          {state.assets.length === 0 ? (
            <Text style={[mono]}>(no assets)</Text>
          ) : (
            state.assets.map((asset, index) => {
              const monthlyContribution = assetContributionsMap.get(asset.id) ?? 0;
              const isLast = index === state.assets.length - 1;
              return (
                <React.Fragment key={asset.id}>
                  <View style={{ paddingBottom: theme.spacing.base, gap: theme.spacing.hair }}>
                    <Text style={[mono]}>Asset ID: {asset.id}</Text>
                    <Text style={[mono]}>Name: {asset.name}</Text>
                    <Text style={[mono]}>Balance: {formatCurrencyFull(asset.balance)}</Text>
                    <Text style={[mono]}>
                      Growth rate: {formatPercent(asset.annualGrowthRatePct, { decimals: 2 })} per year
                    </Text>
                    <Text style={[mono]}>Liquidity: {formatLiquidity(asset)}</Text>
                    <Text style={[mono]}>Monthly contribution: {formatCurrencyFull(monthlyContribution)}</Text>
                  </View>
                  {!isLast && <Divider />}
                </React.Fragment>
              );
            })
          )}
        </GlassCard>

        {/* Section 3: Liabilities / Loans */}
        <GlassCard>
          <SectionHeader variant="card" title="Section 3: Liabilities / Loans" />
          {state.liabilities.length === 0 ? (
            <Text style={[mono]}>(no liabilities)</Text>
          ) : (
            state.liabilities.map((liability, index) => {
              const derived = loanDerived.get(liability.id);
              const isLoan = liability.kind === 'loan';
              const isLast = index === state.liabilities.length - 1;
              return (
                <React.Fragment key={liability.id}>
                  <View style={{ paddingBottom: theme.spacing.base, gap: theme.spacing.hair }}>
                    <Text style={[mono]}>Loan ID: {liability.id}</Text>
                    <Text style={[mono]}>Name: {liability.name}</Text>
                    <Text style={[mono]}>Outstanding balance: {formatCurrencyFull(liability.balance)}</Text>
                    <Text style={[mono]}>
                      Interest rate: {formatPercent(liability.annualInterestRatePct, { decimals: 2 })} per year
                    </Text>
                    {isLoan && typeof liability.remainingTermYears === 'number' ? (
                      <>
                        <Text style={[mono]}>Remaining term: {liability.remainingTermYears} years</Text>
                        <Text style={[mono]}>Loan start date: null</Text>
                        {derived ? (
                          <>
                            <Text style={[mono]}>Derived (monthly):</Text>
                            <Text style={[mono]}>- Monthly payment: {formatCurrencyFull(derived.monthlyPayment)}</Text>
                            <Text style={[mono]}>
                              - Monthly interest (initial): {formatCurrencyFull(derived.monthlyInterest)}
                            </Text>
                            <Text style={[mono]}>
                              - Monthly principal (initial): {formatCurrencyFull(derived.monthlyPrincipal)}
                            </Text>
                          </>
                        ) : null}
                      </>
                    ) : null}
                  </View>
                  {!isLast && <Divider />}
                </React.Fragment>
              );
            })
          )}
        </GlassCard>

        {/* Section 4: Snapshot Cash Flow (Monthly Inputs) */}
        <GlassCard>
          <SectionHeader variant="card" title="Section 4: Snapshot Cash Flow (Monthly Inputs)" />
          <Text style={[mono]}>Gross income: {formatCurrencyFull(totals.grossIncome)}</Text>
          <Text style={[mono]}>Pension deduction: {formatCurrencyFull(totals.pension)}</Text>
          <Text style={[mono]}>Other deductions: {formatCurrencyFull(totals.deductions)}</Text>
          <Text style={[mono]}>Net income: {formatCurrencyFull(totals.netIncome)}</Text>
          <Text style={[mono]}>Expenses: {formatCurrencyFull(totals.expenses)}</Text>
          <Text style={[mono]}>Available cash: {formatCurrencyFull(totals.availableCash)}</Text>
          <Text style={[mono]}>Asset contributions: {formatCurrencyFull(totals.assetContributions)}</Text>
          <Text style={[mono]}>Debt repayment: {formatCurrencyFull(totals.liabilityReduction)}</Text>
          <Text style={[mono]}>Monthly surplus: {formatCurrencyFull(totals.monthlySurplus)}</Text>
        </GlassCard>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  actions: { flexDirection: 'row' },
});
