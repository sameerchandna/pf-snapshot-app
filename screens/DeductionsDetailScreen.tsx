import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSnapshot } from '../context/SnapshotContext';
import CalculationBreakdown from '../components/CalculationBreakdown';
import DetailScreenShell from '../components/DetailScreenShell';
import { HelpContent } from './EditableCollectionScreen';
import { selectDeductions, selectGrossIncome, selectNetIncome, selectPension } from '../engines/selectors';
import { formatCurrencyFull, formatCurrencyFullSigned } from '../ui/formatters';
import { useTheme } from '../ui/theme/useTheme';
import { typography, radius, spacing, layout } from '../ui/theme/theme';

const otherDeductionsHelpContent: HelpContent = {
  title: 'Other Deductions',
  sections: [
    {
      heading: 'Where this fits in the model',
      paragraphs: [
        'Other Deductions capture non-discretionary reductions from income that are not expenses.',
      ],
    },
    {
      heading: 'What are Other Deductions?',
      paragraphs: [
        'These are amounts removed from income that are not taxes, pensions, or discretionary spending.',
      ],
    },
    {
      heading: 'Why Other Deductions matter',
      paragraphs: [
        'They explain why gross income differs from net income.',
        'They improve transparency in cash-flow attribution.',
      ],
    },
    {
      heading: 'How to use this screen',
      paragraphs: [
        'Enter deductions as monthly amounts.',
        'Include only deductions that reduce take-home pay.',
      ],
    },
    {
      heading: 'What this screen does not do',
      paragraphs: [
        'This screen does not categorise deductions.',
        'It does not judge their value.',
        'It does not optimise income structure.',
      ],
    },
    {
      heading: 'How this affects Projection',
      paragraphs: [
        'Deductions reduce net income and therefore reduce available cash downstream.',
      ],
    },
  ],
};

export default function DeductionsDetailScreen() {
  const { theme } = useTheme();
  const { state } = useSnapshot();
  const grossIncomeValue: number = selectGrossIncome(state);
  const pensionValue: number = selectPension(state);
  const netIncomeValue: number = selectNetIncome(state);
  const deductionsValue: number = selectDeductions(state);
  const deductionsText: string = formatCurrencyFullSigned(-deductionsValue);

  return (
    <DetailScreenShell
      title="Other Deductions"
      totalText={deductionsText}
      subtextMain="Calculated gap between gross pay and take-home pay"
      helpContent={otherDeductionsHelpContent}
    >
      <CalculationBreakdown
        formula="Other Deductions = Gross Income − Pension − Net Income"
        inputs={[
        { label: "Gross Income", value: formatCurrencyFull(grossIncomeValue) },
        { label: "Pension", value: formatCurrencyFullSigned(-pensionValue) },
        { label: "Net Income", value: formatCurrencyFull(netIncomeValue) },
        ]}
        result={deductionsText}
      note={'Clamped at 0 (never shows as positive "deductions").'}
      />
    </DetailScreenShell>
  );
}
