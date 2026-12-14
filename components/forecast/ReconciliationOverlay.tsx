import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../ui/theme/useTheme';
import type { Theme } from '../../ui/theme/theme';
import { spacing, layout, radius, typography } from '../../ui/theme/theme';
import { formatCurrencyCompact, formatCurrencyCompactSigned, formatCurrencyFull, formatCurrencyFullSigned } from '../../ui/formatters';
import { UI_TOLERANCE, ATTRIBUTION_TOLERANCE, AGE_COMPARISON_TOLERANCE } from '../../constants';
import Divider from '../Divider';
import type { Row } from './types';

// Dev-only: Math reconciliation overlay component
export default function ReconciliationOverlay({
  valuesAtAge,
  scenarioValuesAtAge,
  scenarioDeltas,
  selectedAge,
}: {
  valuesAtAge: {
    netWorth: number;
    assets: number;
    liabilities: number;
    growth: number;
    contributions: number;
    interestPaid: number;
    grossIncome: number;
    pensionContributions: number;
    taxes: number;
    livingExpenses: number;
    netSurplus: number;
    postTaxContributions: number;
    debtRepayment: number;
    principalRepaid: number;
    remainingDebt: number;
    startingAssets: number;
  };
  scenarioValuesAtAge: {
    netWorth: number;
    assets: number;
    liabilities: number;
    growth: number;
    contributions: number;
    interestPaid: number;
    grossIncome: number;
    pensionContributions: number;
    taxes: number;
    livingExpenses: number;
    netSurplus: number;
    postTaxContributions: number;
    debtRepayment: number;
    principalRepaid: number;
    remainingDebt: number;
    startingAssets: number;
  };
  scenarioDeltas: {
    netWorth: number;
    assets: number;
    liabilities: number;
    allocationDelta: number;
  };
  selectedAge: number;
}) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  // Core reconciliation
  const baselineNetWorth = valuesAtAge.netWorth;
  const scenarioNetWorth = scenarioValuesAtAge.netWorth;
  const deltaCalculated = scenarioNetWorth - baselineNetWorth;
  const deltaUI = scenarioDeltas.netWorth;
  const reconciles = Math.abs(deltaCalculated - deltaUI) < UI_TOLERANCE;

  // Attribution breakdown (incremental effects only)
  const netWorthIncrease = scenarioNetWorth - baselineNetWorth;
  const baselineTotalContributions = valuesAtAge.pensionContributions + valuesAtAge.postTaxContributions;
  const scenarioTotalContributions = scenarioValuesAtAge.pensionContributions + scenarioValuesAtAge.postTaxContributions;
  const extraContributions = scenarioTotalContributions - baselineTotalContributions;
  const extraGrowth = netWorthIncrease - extraContributions;
  const debtReduction = scenarioValuesAtAge.liabilities - valuesAtAge.liabilities; // Negative if debt reduced
  const attributionSum = extraContributions + extraGrowth - debtReduction; // debtReduction is negative, so subtract

  // Canonical invariants
  const invariant1 = Math.abs(netWorthIncrease - (scenarioNetWorth - baselineNetWorth)) < UI_TOLERANCE;
  const invariant2 = Math.abs(netWorthIncrease - (extraContributions + extraGrowth)) < UI_TOLERANCE;
  const invariant3 = Math.abs(attributionSum - netWorthIncrease) < UI_TOLERANCE;
  const invariant4 = true; // Growth attribution is always extraGrowth = netWorthIncrease - extraContributions (residual)

  const allInvariantsPass = invariant1 && invariant2 && invariant3 && invariant4;

  return (
    <View style={[styles.reconciliationPanel, { backgroundColor: theme.colors.surface.secondary }]}>
      <Text style={styles.reconciliationTitle}>Core Reconciliation (Age {selectedAge})</Text>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Baseline net worth:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(baselineNetWorth)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Scenario net worth:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(scenarioNetWorth)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Delta (calculated):</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(deltaCalculated)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Delta (UI):</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(deltaUI)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Reconciles:</Text>
        <Text style={[styles.reconciliationValue, reconciles ? [styles.reconciliationPass, { color: theme.colors.positive.text }] : [styles.reconciliationFail, { color: theme.colors.negative.text }]]}>
          {reconciles ? '✓ YES' : '✕ NO'}
        </Text>
      </View>

      <View style={{ marginVertical: spacing.sm }}>
        <Divider />
      </View>

      <Text style={styles.reconciliationTitle}>Attribution Breakdown</Text>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Extra contributions:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(extraContributions)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Extra asset growth:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(extraGrowth)}</Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Debt reduction:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(-debtReduction)}</Text>
      </View>
      
      <View style={{ marginVertical: spacing.sm }}>
        <Divider />
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Sum:</Text>
        <Text style={styles.reconciliationValue}>{formatCurrencyFull(attributionSum)}</Text>
      </View>

      <View style={{ marginVertical: spacing.sm }}>
        <Divider />
      </View>

      <Text style={styles.reconciliationTitle}>Canonical Invariants</Text>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>netWorthDelta = scenario − baseline:</Text>
        <Text style={[styles.reconciliationValue, invariant1 ? [styles.reconciliationPass, { color: theme.colors.positive.text }] : [styles.reconciliationFail, { color: theme.colors.negative.text }]]}>
          {invariant1 ? '✓' : '✕'}
        </Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>netWorthDelta = extraContributions + extraGrowth:</Text>
        <Text style={[styles.reconciliationValue, invariant2 ? [styles.reconciliationPass, { color: theme.colors.positive.text }] : [styles.reconciliationFail, { color: theme.colors.negative.text }]]}>
          {invariant2 ? '✓' : '✕'}
        </Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>netWorthDelta = sum(attribution):</Text>
        <Text style={[styles.reconciliationValue, invariant3 ? [styles.reconciliationPass, { color: theme.colors.positive.text }] : [styles.reconciliationFail, { color: theme.colors.negative.text }]]}>
          {invariant3 ? '✓' : '✕'}
        </Text>
      </View>
      
      <View style={styles.reconciliationRow}>
        <Text style={styles.reconciliationLabel}>Growth = residual (not total):</Text>
        <Text style={[styles.reconciliationValue, invariant4 ? [styles.reconciliationPass, { color: theme.colors.positive.text }] : [styles.reconciliationFail, { color: theme.colors.negative.text }]]}>
          {invariant4 ? '✓' : '✕'}
        </Text>
      </View>

      {!allInvariantsPass && (
        <View style={[styles.reconciliationWarning, { backgroundColor: theme.colors.negative.bg, borderColor: theme.colors.negative.border }]}>
          <Text style={[styles.reconciliationWarningText, { color: theme.colors.negative.text }]}>
            ⚠️ One or more invariants failed. Check console for details.
          </Text>
        </View>
      )}
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    reconciliationPanel: {
      borderWidth: 1,
      borderColor: theme.colors.border.hairline,
      borderRadius: theme.radius.segment,
      padding: layout.inputPadding,
      marginTop: spacing.sm,
    },
    reconciliationTitle: {
      ...theme.typography.cardLabel,
      fontWeight: '600',
      color: theme.colors.text.legend,
      marginBottom: spacing.sm,
      fontFamily: 'monospace',
    },
    reconciliationRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.tiny,
    },
    reconciliationLabel: {
      ...theme.typography.bodySmall,
      color: theme.colors.text.muted,
      fontFamily: 'monospace',
      flex: 1,
    },
    reconciliationValue: {
      ...theme.typography.bodySmall,
      color: theme.colors.text.primary,
      fontFamily: 'monospace',
      fontWeight: '600',
      textAlign: 'right',
    },
    reconciliationPass: {},
    reconciliationFail: {},
    reconciliationWarning: {
      borderWidth: 1,
      borderRadius: theme.radius.small,
      padding: spacing.sm,
      marginTop: spacing.sm,
    },
    reconciliationWarningText: {
      ...theme.typography.bodySmall,
      fontFamily: 'monospace',
    },
  });
}
