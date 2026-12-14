import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSnapshot } from '../context/SnapshotContext';
import CalculationBreakdown from '../components/CalculationBreakdown';
import DetailScreenShell from '../components/DetailScreenShell';
import { HelpContent } from './EditableCollectionScreen';
import { selectAssets, selectLiabilities, selectNetWorth } from '../engines/selectors';
import { formatCurrencyFull, formatCurrencyFullSigned } from '../ui/formatters';
import { useTheme } from '../ui/theme/useTheme';
import { spacing, layout } from '../ui/theme/theme';

const netWorthHelpContent: HelpContent = {
  title: 'Net Worth',
  sections: [
    {
      heading: 'Where this fits in the model',
      paragraphs: [
        'Net Worth is the difference between assets and liabilities.',
      ],
    },
    {
      heading: 'What is Net Worth?',
      paragraphs: [
        'Net Worth represents your current financial position.',
        'It is calculated as assets minus liabilities.',
      ],
    },
    {
      heading: 'Why Net Worth matters',
      paragraphs: [
        'Net Worth summarises your financial system and tracks progress over time.',
      ],
    },
    {
      heading: 'What this screen does not do',
      paragraphs: [
        'This screen does not predict success.',
        'It does not compare you to others.',
      ],
    },
    {
      heading: 'How this affects Projection',
      paragraphs: [
        'Projection shows how net worth evolves over time based on cash flow, growth, and debt mechanics.',
      ],
    },
  ],
};

export default function NetWorthDetailScreen() {
  const { theme } = useTheme();

  const { state } = useSnapshot();
  const totalAssetsValue: number = selectAssets(state);
  const totalLiabilitiesValue: number = selectLiabilities(state);
  const netWorthValue: number = selectNetWorth(state);
  const netWorthText: string = formatCurrencyFullSigned(netWorthValue);

  return (
    <DetailScreenShell
      title="Net Worth"
      totalText={netWorthText}
      subtextMain="Calculated from your assets and liabilities"
      helpContent={netWorthHelpContent}
    >
      <CalculationBreakdown
        formula="Net Worth = Total Assets − Total Liabilities"
        inputs={[
        { label: "Total Assets", value: formatCurrencyFull(totalAssetsValue) },
        { label: "Total Liabilities", value: formatCurrencyFull(totalLiabilitiesValue) },
        ]}
        result={netWorthText}
      />
    </DetailScreenShell>
  );
}



