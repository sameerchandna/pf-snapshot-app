/**
 * Phase 10.4: Goals Section
 *
 * Displays goal assessments below the interpretation card.
 * Each goal shows on-track / off-track / achieved status.
 * Tapping "Edit" navigates to the goal editing screen.
 */

import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassCard from './glass/GlassCard';
import SectionHeader from './SectionHeader';
import Button from './Button';
import ListRow from './ListRow';
import { formatCurrencyCompact } from '../ui/formatters';
import type { GoalAssessment } from '../insights/interpretProjection';

interface GoalsSectionProps {
  goals: GoalAssessment[];
  onEditPress?: () => void;
}

function statusText(goal: GoalAssessment): string {
  if (goal.status === 'achieved') {
    return goal.achievedAge !== null ? `Achieved at age ${Math.round(goal.achievedAge)}` : 'Achieved';
  }
  if (goal.status === 'on_track') {
    return goal.achievedAge !== null ? `On track — age ${Math.round(goal.achievedAge)}` : 'On track';
  }
  // off_track
  if (goal.gap !== null && goal.targetAge !== null) {
    return `Off track — ${formatCurrencyCompact(goal.gap)} gap at ${goal.targetAge}`;
  }
  if (goal.gap !== null) {
    return `Off track — ${formatCurrencyCompact(goal.gap)} gap`;
  }
  return 'Off track';
}

export default function GoalsSection({ goals, onEditPress }: GoalsSectionProps) {
  const { theme } = useTheme();

  if (goals.length === 0) return null;

  return (
    <GlassCard>
      <SectionHeader
        variant="card"
        title="Goals"
        right={onEditPress ? <Button variant="text" size="sm" onPress={onEditPress}>Edit</Button> : undefined}
      />
      {goals.map((goal, index) => (
        <ListRow
          key={`${goal.goalType}-${index}`}
          title={goal.label}
          subtitle={statusText(goal)}
          divider={index < goals.length - 1}
          leading={
            <View
              style={[
                {
                  width: theme.size.legendDot,
                  height: theme.size.legendDot,
                  borderRadius: theme.size.legendDot / 2,
                  backgroundColor: goal.status === 'off_track' ? theme.colors.warning.text : goal.status === 'on_track' ? theme.colors.positive.text : theme.colors.accent.strong,
                },
              ]}
            />
          }
        />
      ))}
    </GlassCard>
  );
}
