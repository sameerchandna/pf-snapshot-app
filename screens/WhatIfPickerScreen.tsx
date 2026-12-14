import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassPill from '../components/glass/GlassPill';
import ScreenHeader from '../components/ScreenHeader';
import SectionHeader from '../components/SectionHeader';
import ListRow from '../components/ListRow';
import IconTile from '../components/IconTile';
import type { IconName } from '../components/Icon';
import { SCENARIO_TEMPLATES } from '../domain/scenario/templates';
import type { ScenarioTemplate } from '../domain/scenario/templates';
import { useTheme } from '../ui/theme/useTheme';

// ── Find Out questions (back-solve analytical questions) ──────────────────────

type FindOutQuestionId = 'ASSETS_LONGEVITY';
type FindOutQuestion = {
  id: FindOutQuestionId;
  question: string;
  description: string;
  icon: string;
};

const FIND_OUT_QUESTIONS: FindOutQuestion[] = [
  {
    id: 'ASSETS_LONGEVITY',
    question: 'How long will my liquid assets last?',
    description: 'If you stopped working today, how long before the money runs out?',
    icon: 'Hourglass',
  },
];

const SHORT_LABELS: Record<string, string> = {
  'savings-what-if':  'Save & Grow',
  'mortgage-what-if': 'Overpay your mortgage',
  'retire-at-age':    'When can I retire?',
  'spend-less':       'Spend Less',
  'go-part-time':     'Part Time',
  'have-a-baby':      'Have a Baby',
  'increase-income':  'Increase Income',
  'income-reduces':   'Income stops or reduces',
};

const FIND_OUT_LABELS: Record<FindOutQuestionId, string> = {
  ASSETS_LONGEVITY: 'Asset Runway',
};

// ── Icons: template icon keys → Ionicons (the app's single icon set) ─────────

const TEMPLATE_ICONS: Record<string, IconName> = {
  TrendUp: 'trending-up-outline',
  ChartLineUp: 'stats-chart-outline',
  ChartLineDown: 'trending-down-outline',
  HouseSimple: 'home-outline',
  Hourglass: 'hourglass-outline',
  PiggyBank: 'wallet-outline',
  Clock: 'time-outline',
  Baby: 'happy-outline',
};
const iconFor = (key: string): IconName => TEMPLATE_ICONS[key] ?? 'trending-up-outline';

// ── Screen ────────────────────────────────────────────────────────────────────

export default function WhatIfPickerScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const displayGroups = [
    {
      label: 'What you can do...',
      templates: SCENARIO_TEMPLATES.filter(t => t.category === 'assets' || t.category === 'liabilities'),
    },
    {
      label: 'What can happen to you...',
      templates: SCENARIO_TEMPLATES.filter(t => t.category === 'events'),
    },
  ].filter(g => g.templates.length > 0);

  const wonderTemplates = SCENARIO_TEMPLATES.filter(t => t.category === 'wonder');

  const templateRow = (template: ScenarioTemplate, isLast: boolean) => {
    const enabled = template.enabled;
    return (
      <ListRow
        key={template.id}
        leading={<IconTile icon={iconFor(template.icon)} tone="neutral" />}
        title={SHORT_LABELS[template.id] ?? template.question}
        subtitle={template.description}
        value={enabled ? undefined : <GlassPill label="Coming soon" size="sm" style={styles.centered} />}
        chevron={enabled}
        disabled={!enabled}
        onPress={enabled ? () => navigation.navigate('ScenarioExplorer', { templateId: template.id }) : undefined}
        divider={!isLast}
      />
    );
  };

  const questionRow = (question: FindOutQuestion, isLast: boolean) => (
    <ListRow
      key={question.id}
      leading={<IconTile icon={iconFor(question.icon)} tone="neutral" />}
      title={FIND_OUT_LABELS[question.id]}
      subtitle={question.description}
      chevron
      onPress={() => navigation.navigate('QuestionAnswer', { questionId: question.id })}
      divider={!isLast}
    />
  );

  return (
    <GlassScreen header={<ScreenHeader variant="large" title="Explore" />}>
      <View style={[styles.stack, { gap: theme.layout.sectionGap }]}>
        {displayGroups.map(group => (
          <View key={group.label}>
            <SectionHeader title={group.label} />
            <GlassCard>
              {group.templates.map((t, i) => templateRow(t, i === group.templates.length - 1))}
            </GlassCard>
          </View>
        ))}

        <View>
          <SectionHeader title="You might wonder..." />
          <GlassCard>
            {FIND_OUT_QUESTIONS.map((q, i) => questionRow(q, i === FIND_OUT_QUESTIONS.length - 1 && wonderTemplates.length === 0))}
            {wonderTemplates.map((t, i) => templateRow(t, i === wonderTemplates.length - 1))}
          </GlassCard>
        </View>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  centered: { alignSelf: 'center' },
});
