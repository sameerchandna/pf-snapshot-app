import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSnapshot } from '../context/SnapshotContext';
import { useTheme } from '../ui/theme/useTheme';
import CalculationBreakdown from '../components/CalculationBreakdown';
import DetailScreenShell from '../components/DetailScreenShell';
import { HelpContent } from './EditableCollectionScreen';
import {
  selectAssetContributions,
  selectAvailableCash,
  selectSnapshotLiabilityReduction,
  selectMonthlySurplus,
} from '../engines/selectors';
import { formatCurrencyFullSigned } from '../ui/formatters';
import { spacing, layout } from '../ui/theme/theme';

const monthlySurplusHelpContent: HelpContent = {
  title: 'Monthly Surplus',
  sections: [
    {
      heading: 'Where this fits in the model',
      paragraphs: [
        'Monthly Surplus is what is left after all allocations are applied.',
      ],
    },
    {
      heading: 'What is Monthly Surplus?',
      paragraphs: [
        'It represents cash that is not spent, invested, or used to reduce debt.',
        'Monthly Surplus is a FLOW signal — it shows money movement per month, not an asset balance.',
      ],
    },
    {
      heading: 'Why Monthly Surplus matters',
      paragraphs: [
        'It reflects slack, optionality, and resilience in the system.',
      ],
    },
    {
      heading: 'How this affects Projection',
      paragraphs: [
        'Monthly Surplus does not automatically accumulate into your cash balance.',
        'It represents available cashflow that can be allocated to assets or debt reduction through scenarios.',
        'Your cash balance (shown in Assets) only changes if you explicitly choose to save or transfer money.',
      ],
    },
  ],
};

export default function MonthlySurplusDetailScreen() {
  const { theme } = useTheme();

  const { state } = useSnapshot();
  const totalAssetContributionsValue: number = selectAssetContributions(state);
  const totalLiabilityReductionsValue: number = selectSnapshotLiabilityReduction(state);
  const availableCashValue: number = selectAvailableCash(state);
  const monthlySurplusValue: number = selectMonthlySurplus(state);
  const monthlySurplusText: string = formatCurrencyFullSigned(monthlySurplusValue);

  const availableCashText: string = formatCurrencyFullSigned(availableCashValue);
  const liabilityReductionText: string = formatCurrencyFullSigned(-totalLiabilityReductionsValue);
  const assetContributionText: string = formatCurrencyFullSigned(-totalAssetContributionsValue);

  return (
    <DetailScreenShell
      title="Monthly Surplus"
      totalText={monthlySurplusText}
      subtextMain="Calculated from available cash and planned outflows"
      helpContent={monthlySurplusHelpContent}
    >
      <CalculationBreakdown
        formula="Monthly Surplus = Available Cash − Liability Reduction − Asset Contribution"
        inputs={[
        { label: "Available Cash", value: availableCashText },
        { label: "Liability Reduction", value: liabilityReductionText },
        { label: "Asset Contribution", value: assetContributionText },
        ]}
        result={monthlySurplusText}
      />
    </DetailScreenShell>
  );
}


