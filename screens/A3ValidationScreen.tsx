import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import ListRow from '../components/ListRow';
import SectionHeader from '../components/SectionHeader';
import { useSnapshot } from '../context/SnapshotContext';
import { computeProjectionSeries, computeProjectionSummary } from '../engines/projectionEngine';
import { computeA3Attribution } from '../engines/computeA3Attribution';
import { formatCurrencyFull, formatCurrencyFullSigned } from '../ui/formatters';
import { buildProjectionInputsFromState } from '../projection/buildProjectionInputs';
import { ATTRIBUTION_TOLERANCE } from '../constants';
import { selectMonthlySurplus } from '../engines/selectors';
import { useTheme } from '../ui/theme/useTheme';

// Phase 3.3: Removed local computeMonthlySurplus() - use selectMonthlySurplus() instead
// Monthly surplus is now single-sourced from selector (no manual computation, no clamping)

function fmtBalance(v: number): string {
  return formatCurrencyFull(v);
}

function fmtInflow(v: number): string {
  return v >= 0 ? `+${formatCurrencyFull(v)}` : formatCurrencyFullSigned(v);
}

function fmtOutflow(v: number): string {
  // Expect positive magnitudes; render as negative cash out.
  return formatCurrencyFullSigned(-Math.abs(v));
}

export default function A3ValidationScreen() {
  const { theme } = useTheme();
  const { state, isSwitching } = useSnapshot();

  const projection = useMemo(() => {
    // Use helper to filter inactive items and contributions to inactive assets
    const inputs = buildProjectionInputsFromState(state);

    const projectionSeries = computeProjectionSeries(inputs);
    const projectionSummary = computeProjectionSummary(inputs);
    return { projectionSeries, projectionSummary, inputs };
  }, [state]);

  const a3 = useMemo(() => {
    // Gate: Prevent attribution computation during profile/mode switches
    if (isSwitching) {
      // Return a placeholder attribution during switching to avoid errors
      // This will be recomputed once switching completes
      return {
        startingNetWorth: 0,
        endingNetWorth: 0,
        cashflow: {
          grossIncome: 0,
          pensionContributions: 0,
          taxes: 0,
          livingExpenses: 0,
          netSurplus: 0,
          postTaxContributions: 0,
          debtRepayment: 0,
        },
        debt: {
          interestPaid: 0,
          principalRepaid: 0,
          remainingDebt: 0,
        },
        assets: {
          startingValue: 0,
          contributions: 0,
          growth: 0,
          endingValue: 0,
        },
        reconciliation: {
          lhs: 0,
          rhs: 0,
          delta: 0,
        },
        inactiveCounts: {
          assets: 0,
          liabilities: 0,
          expenses: 0,
        },
      };
    }
    
    return computeA3Attribution({
      snapshot: state,
      projectionSeries: projection.projectionSeries,
      projectionSummary: projection.projectionSummary,
      projectionInputs: projection.inputs, // Use actual simulation inputs to match summary contributions
    });
  }, [projection.projectionSeries, projection.projectionSummary, projection.inputs, state, isSwitching]);

  const deltaBad: boolean = Math.abs(a3.reconciliation.delta) > ATTRIBUTION_TOLERANCE;

  return (
    <GlassScreen header={<ScreenHeader title="A3 Validation" />}>
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        <GlassCard>
          <SectionHeader variant="card" title="A3 Validation" />
          <ListRow title="Starting Net Worth" value={fmtBalance(a3.startingNetWorth)} />
          <ListRow title="Ending Net Worth" value={fmtBalance(a3.endingNetWorth)} />
        </GlassCard>

        <GlassCard>
          <SectionHeader variant="card" title="Cashflow" />
          <ListRow title="Gross income" value={fmtInflow(a3.cashflow.grossIncome)} />
          <ListRow title="Taxes" value={fmtOutflow(a3.cashflow.taxes)} />
          <ListRow title="Living expenses" value={fmtOutflow(a3.cashflow.livingExpenses)} />
          <ListRow title="Net surplus" value={fmtInflow(a3.cashflow.netSurplus)} />
          <ListRow title="Post-tax contributions" value={fmtOutflow(a3.cashflow.postTaxContributions)} />
          <ListRow title="Debt repayment (loan principal)" value={fmtOutflow(a3.cashflow.debtRepayment)} />
          {/* Phase 3.3: Use selector for monthly surplus (single source of truth, no clamping) */}
          <ListRow title="Unallocated cash" value={fmtOutflow(selectMonthlySurplus(state))} />
        </GlassCard>

        <GlassCard>
          <SectionHeader variant="card" title="Debt" />
          <ListRow title="Interest paid" value={fmtOutflow(a3.debt.interestPaid)} />
          <ListRow title="Principal repaid" value={fmtOutflow(a3.debt.principalRepaid)} />
          <ListRow title="Remaining debt" value={fmtBalance(a3.debt.remainingDebt)} />
        </GlassCard>

        <GlassCard>
          <SectionHeader variant="card" title="Assets" />
          <ListRow title="Starting value" value={fmtBalance(a3.assets.startingValue)} />
          <ListRow title="Contributions" value={fmtBalance(a3.assets.contributions)} />
          <ListRow title="Growth" value={fmtInflow(a3.assets.growth)} />
          <ListRow title="Ending value" value={fmtBalance(a3.assets.endingValue)} />
        </GlassCard>

        <GlassCard>
          <SectionHeader variant="card" title="Reconciliation" />
          <ListRow title="LHS (ending net worth)" value={fmtBalance(a3.reconciliation.lhs)} />
          <ListRow title="RHS (reconstructed)" value={fmtBalance(a3.reconciliation.rhs)} />
          <ListRow
            title="Delta (lhs - rhs)"
            value={formatCurrencyFullSigned(a3.reconciliation.delta)}
            valueTone={deltaBad ? 'negative' : 'neutral'}
            divider={false}
          />
          {deltaBad ? <Text style={[theme.typography.body, { color: theme.colors.negative.text }]}>Delta is outside tolerance (|delta| &gt; £1).</Text> : null}
        </GlassCard>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
});
