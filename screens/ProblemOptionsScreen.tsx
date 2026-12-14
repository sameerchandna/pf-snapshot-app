// ProblemOptionsScreen
//
// Full-screen replacement for ProblemSolverModal. Shows all detected problems,
// each in its own section with back-solved lever options underneath.
// Tapping a solvable lever navigates to ScenarioExplorer with pre-filled values.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import IconTile from '../components/IconTile';
import ListRow from '../components/ListRow';
import type { IconName } from '../components/Icon';
import SectionHeader from '../components/SectionHeader';
import { useTheme } from '../ui/theme/useTheme';
import { formatCurrencyCompact, formatYearsMonths } from '../ui/formatters';
import type { DetectedProblem } from '../projection/detectProblems';
import type { LeverSolution } from '../projection/backSolve';

// ─── Types ────────────────────────────────────────────────────────────────────

type NavParams = {
  templateId: string;
  initialValue?: number;
  initialGrowthRate?: number;
  initialTargetId?: string;
  returnToTab: string;
};

export type LeverWithNav = LeverSolution & {
  navParams: NavParams | null;
};

export type ProblemSection = {
  problem: DetectedProblem;
  levers: LeverWithNav[];
};

type RouteParams = {
  problemSections: ProblemSection[];
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function problemTitle(problem: DetectedProblem): string {
  return problem.kind === 'BRIDGE_GAP' ? 'Bridge Gap' : 'Longevity Gap';
}

function problemDescription(problem: DetectedProblem): string {
  if (problem.kind === 'BRIDGE_GAP') {
    return (
      `Your savings run out at age ${problem.liquidDepletionAge}, but your ` +
      `${problem.bridgeAssetName} doesn't unlock until age ${problem.lockedUnlockAge} — ` +
      `that's a ${formatYearsMonths(problem.gapYears)} gap. The ways you could fix this are:`
    );
  }
  return (
    `Your assets run out at age ${Math.round(problem.depletionAge)}, but your plan runs to ` +
    `age ${problem.endAge} — that's a ${formatYearsMonths(problem.shortfallYears)} shortfall. ` +
    `The ways you could fix this are:`
  );
}

const LEVER_ICONS: Record<LeverSolution['kind'], IconName> = {
  CHANGE_RETIREMENT_AGE: 'calendar-outline',
  FLOW_TO_ASSET: 'wallet-outline',
  REDUCE_EXPENSES: 'receipt-outline',
  CHANGE_ASSET_GROWTH_RATE: 'trending-up-outline',
};

function formatLeverSummary(lever: LeverSolution): string {
  switch (lever.kind) {
    case 'CHANGE_RETIREMENT_AGE':
      return lever.solvedValue !== null
        ? `Retire a bit later, at age ${Math.round(lever.solvedValue)}`
        : `Retiring later alone won't close this gap`;
    case 'FLOW_TO_ASSET':
      return lever.solvedValue !== null
        ? `Invest ${formatCurrencyCompact(lever.solvedValue)} more per month`
        : `Investing more alone won't close this gap`;
    case 'REDUCE_EXPENSES':
      return lever.solvedValue !== null
        ? `Spend ${formatCurrencyCompact(lever.solvedValue)} less per month`
        : `Spending less alone won't close this gap`;
    case 'CHANGE_ASSET_GROWTH_RATE':
      return lever.solvedValue !== null
        ? `${lever.assetName} would need to grow at ${lever.solvedValue.toFixed(1)}% per year`
        : `Better growth alone won't close this gap`;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProblemOptionsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { problemSections } = route.params as RouteParams;

  return (
    <GlassScreen header={<ScreenHeader title="Fix My Plan" />}>
      <View style={[styles.stack, { gap: theme.layout.sectionGap }]}>
        {problemSections.map((section, sectionIndex) => {
          const { problem, levers } = section;
          return (
            <View key={`${problem.kind}-${sectionIndex}`}>
              <SectionHeader title={problemTitle(problem)} />
              <GlassCard>
                <Text style={[theme.typography.body, { color: theme.colors.text.secondary, marginBottom: theme.spacing.sm }]}>
                  {problemDescription(problem)}
                </Text>
                {levers.map((lever, index) => {
                  const isSolvable = lever.solvedValue !== null && lever.navParams !== null;
                  return (
                    <ListRow
                      key={lever.kind}
                      leading={<IconTile icon={LEVER_ICONS[lever.kind]} tone="neutral" />}
                      title={formatLeverSummary(lever)}
                      chevron={isSolvable}
                      disabled={!isSolvable}
                      divider={index < levers.length - 1}
                      onPress={
                        isSolvable
                          ? () => navigation.navigate('WhatIfTab', { screen: 'ScenarioExplorer', params: lever.navParams })
                          : undefined
                      }
                    />
                  );
                })}
              </GlassCard>
            </View>
          );
        })}
        <Text style={[theme.typography.caption, { color: theme.colors.text.muted, textAlign: 'center' }]}>
          These are the minimum changes needed to close each gap on their own. Tap one to explore.
        </Text>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
});
