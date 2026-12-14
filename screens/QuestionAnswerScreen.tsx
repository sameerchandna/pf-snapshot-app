import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import Button from '../components/Button';
import { useSnapshot } from '../context/SnapshotContext';
import { buildProjectionInputsFromState } from '../projection/buildProjectionInputs';
import { computeProjectionSummary } from '../engines/projectionEngine';
import { backSolveEarliestRetirement } from '../projection/backSolve';
import {
  generateEarliestRetirementExplanation,
  generateAssetsLongevityExplanation,
} from '../projection/generateQuestionExplanation';
import { useTheme } from '../ui/theme/useTheme';

type QuestionId = 'EARLIEST_RETIREMENT' | 'ASSETS_LONGEVITY';

type RouteParams = {
  questionId: QuestionId;
};

const QUESTION_META: Record<QuestionId, { title: string; subtitle: string }> = {
  EARLIEST_RETIREMENT: {
    title: 'Earliest retirement',
    subtitle: "What's the earliest age I can retire?",
  },
  ASSETS_LONGEVITY: {
    title: 'Asset longevity',
    subtitle: 'How long will my liquid assets last?',
  },
};

export default function QuestionAnswerScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { questionId } = route.params as RouteParams;
  const { state } = useSnapshot();

  const meta = QUESTION_META[questionId];

  const { heroAnswer, heroLabel, paragraphs, ctaLabel, ctaParams } = useMemo(() => {
    const inputs = buildProjectionInputsFromState(state);
    const summary = computeProjectionSummary(inputs);
    const assetsWithAvailability = state.assets.filter(a => a.isActive !== false);

    if (questionId === 'EARLIEST_RETIREMENT') {
      const retirementResult = backSolveEarliestRetirement(inputs, assetsWithAvailability);
      const { earliestAge, currentProblems } = retirementResult;

      // Hero shows the earliest viable age, or a placeholder if unsolvable
      const hero = earliestAge !== null ? `Age ${earliestAge}` : 'Not achievable';
      // If current plan has gaps and earliestAge > planned, clarify it's a minimum, not earlier
      const heroLabel =
        currentProblems.length > 0 && earliestAge !== null && earliestAge > inputs.retirementAge
          ? 'Minimum viable retirement age'
          : 'Earliest retirement age';

      const paras = generateEarliestRetirementExplanation(inputs, assetsWithAvailability, retirementResult);

      const hasExploreCta = earliestAge !== null;

      return {
        heroAnswer: hero,
        heroLabel,
        paragraphs: paras,
        ctaLabel: hasExploreCta ? `Explore retiring at age ${earliestAge}` : null,
        ctaParams: hasExploreCta
          ? {
              templateId: 'retire-at-age',
              initialValue: earliestAge,
              returnToTab: 'WhatIfTab',
            }
          : null,
      };
    }

    // ASSETS_LONGEVITY
    const depAge = summary.depletionAge;
    const hero =
      depAge !== undefined
        ? `Age ${Math.round(depAge)}`
        : `Beyond age ${inputs.endAge}`;

    const paras = generateAssetsLongevityExplanation(inputs, assetsWithAvailability, summary);

    const hasExploreCta = depAge !== undefined;

    return {
      heroAnswer: hero,
      heroLabel: 'Assets last until',
      paragraphs: paras,
      ctaLabel: hasExploreCta ? 'Explore investing more' : null,
      ctaParams: hasExploreCta
        ? {
            templateId: 'savings-what-if',
            returnToTab: 'WhatIfTab',
          }
        : null,
    };
  }, [questionId, state]);

  const handleExploreCta = () => {
    if (!ctaParams) return;
    navigation.navigate('ScenarioExplorer', ctaParams);
  };

  return (
    <GlassScreen header={<ScreenHeader title={meta.title} />}>
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        {/* Hero answer */}
        <GlassCard>
          <View style={{ gap: theme.spacing.xs }}>
            <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>
              {heroLabel}
            </Text>
            <Text style={[theme.typography.valueMedium, { color: theme.colors.text.primary }]}>
              {heroAnswer}
            </Text>
          </View>
        </GlassCard>

        {/* Explanation paragraphs */}
        {paragraphs.length > 0 && (
          <GlassCard>
            <View style={{ gap: theme.spacing.lg }}>
              {paragraphs.map((para, i) => (
                <View key={i} style={{ gap: theme.spacing.xs }}>
                  <Text
                    style={[
                      theme.typography.cardLabel,
                      {
                        color:
                          para.kind === 'warning'
                            ? theme.colors.warning.text
                            : theme.colors.text.secondary,
                      },
                    ]}
                  >
                    {para.heading}
                  </Text>
                  <Text
                    style={[
                      theme.typography.body,
                      {
                        color:
                          para.kind === 'warning'
                            ? theme.colors.warning.text
                            : theme.colors.text.muted,
                      },
                    ]}
                  >
                    {para.body.trim()}
                  </Text>
                </View>
              ))}
            </View>
          </GlassCard>
        )}

        {/* CTA */}
        {ctaLabel && ctaParams && (
          <View>
            <Button variant="primary" size="md" onPress={handleExploreCta}>{ctaLabel}</Button>
          </View>
        )}
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
});
