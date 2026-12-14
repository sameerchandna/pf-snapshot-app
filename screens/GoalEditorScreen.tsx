/**
 * Phase 10.7: Goal Editor Screen
 *
 * Allows editing the active profile's goals.
 * Accessible from the Goals section "Edit" button on the Projection screen.
 *
 * Each goal has a type, a target amount (£), and an optional target age.
 * "Reset to defaults" clears the stored goals so that computed defaults take over.
 */

import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassSheet from '../components/glass/GlassSheet';
import GlassField from '../components/GlassField';
import IconButton from '../components/IconButton';
import ListRow from '../components/ListRow';
import SectionHeader from '../components/SectionHeader';
import Divider from '../components/Divider';
import Button from '../components/Button';
import { useSnapshot } from '../context/SnapshotContext';
import { selectExpenses } from '../engines/selectors';
import { formatCurrencyFull } from '../ui/formatters';
import { useTheme } from '../ui/theme/useTheme';
import type { GoalConfig } from '../types';

// ─── Goal type labels ─────────────────────────────────────────────────────────

const GOAL_TYPE_LABELS: Record<GoalConfig['type'], string> = {
  fi: 'Financial Independence',
  netWorthMilestone: 'Net Worth Target',
  retirementIncome: 'Retirement Income',
};

const GOAL_TYPE_HINTS: Record<GoalConfig['type'], string> = {
  fi: 'Target net worth needed to cover expenses without working (expenses × 25).',
  netWorthMilestone: 'Reach a specific net worth target, optionally by a given age.',
  retirementIncome: 'Have enough invested to generate a target annual income in retirement.',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeDefaultGoals(monthlyExpenses: number): GoalConfig[] {
  return [
    { type: 'fi', target: Math.round(monthlyExpenses * 12 * 25) },
    { type: 'retirementIncome', target: Math.round(monthlyExpenses * 12), targetAge: 67 },
  ];
}

function goalLabel(goal: GoalConfig): string {
  return GOAL_TYPE_LABELS[goal.type];
}

function targetAgeOf(goal: GoalConfig): number | undefined {
  if (goal.type === 'netWorthMilestone' || goal.type === 'retirementIncome') {
    return goal.targetAge;
  }
  return undefined;
}

// ─── Editable goal row ────────────────────────────────────────────────────────

interface GoalRowProps {
  goal: GoalConfig;
  index: number;
  onChangeTarget: (index: number, value: string) => void;
  onChangeTargetAge: (index: number, value: string) => void;
  onDelete: (index: number) => void;
  isLast: boolean;
}

function GoalRow({ goal, index, onChangeTarget, onChangeTargetAge, onDelete, isLast }: GoalRowProps) {
  const { theme } = useTheme();
  const hasTargetAge = goal.type === 'netWorthMilestone' || goal.type === 'retirementIncome';
  const targetAge = targetAgeOf(goal);

  return (
    <View>
      <View style={{ paddingVertical: theme.spacing.base, gap: theme.spacing.sm }}>
        <View style={styles.headerRow}>
          <Text style={[theme.typography.rowTitle, styles.flex, { color: theme.colors.text.primary }]}>{goalLabel(goal)}</Text>
          <IconButton icon="trash-outline" variant="destructive" size="sm" onPress={() => onDelete(index)} accessibilityLabel="Delete goal" />
        </View>

        <Text style={[theme.typography.caption, { color: theme.colors.text.muted }]}>{GOAL_TYPE_HINTS[goal.type]}</Text>

        <View style={[styles.fieldRow, { gap: theme.spacing.base }]}>
          <Text style={[theme.typography.body, styles.flex, { color: theme.colors.text.secondary }]}>Target (£)</Text>
          <GlassField
            style={styles.fieldInput}
            value={String(goal.target)}
            onChangeText={v => onChangeTarget(index, v)}
            keyboardType="numeric"
            placeholder="0"
            returnKeyType="done"
          />
        </View>

        {hasTargetAge ? (
          <View style={[styles.fieldRow, { gap: theme.spacing.base }]}>
            <Text style={[theme.typography.body, styles.flex, { color: theme.colors.text.secondary }]}>By age (optional)</Text>
            <GlassField
              style={styles.fieldInput}
              value={targetAge != null ? String(targetAge) : ''}
              onChangeText={v => onChangeTargetAge(index, v)}
              keyboardType="numeric"
              placeholder="e.g. 67"
              returnKeyType="done"
            />
          </View>
        ) : null}
      </View>
      {!isLast && <Divider />}
    </View>
  );
}

// ─── Add goal sheet ───────────────────────────────────────────────────────────

const ADDABLE_TYPES: GoalConfig['type'][] = ['fi', 'netWorthMilestone', 'retirementIncome'];

interface AddGoalSheetProps {
  visible: boolean;
  onSelect: (type: GoalConfig['type']) => void;
  onClose: () => void;
  existingTypes: Set<GoalConfig['type']>;
}

function AddGoalSheet({ visible, onSelect, onClose, existingTypes }: AddGoalSheetProps) {
  return (
    <GlassSheet visible={visible} onClose={onClose} title="Add goal">
      {ADDABLE_TYPES.map((type, index) => {
        const alreadyAdded = existingTypes.has(type);
        return (
          <ListRow
            key={type}
            title={GOAL_TYPE_LABELS[type]}
            value={alreadyAdded ? 'Added' : undefined}
            disabled={alreadyAdded}
            divider={index < ADDABLE_TYPES.length - 1}
            onPress={() => onSelect(type)}
          />
        );
      })}
    </GlassSheet>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function GoalEditorScreen() {
  const navigation = useNavigation<any>();
  const { state, profilesState, setGoals } = useSnapshot();
  const { theme } = useTheme();

  const monthlyExpenses = selectExpenses(state);
  const defaultGoals = computeDefaultGoals(monthlyExpenses);

  // Load current stored goals (or fall back to defaults for editing)
  const storedGoals: GoalConfig[] =
    profilesState?.profiles[profilesState.activeProfileId]?.goalState?.goals ?? [];

  const initialGoals: GoalConfig[] =
    storedGoals.length > 0 ? storedGoals : defaultGoals;

  const [goals, setLocalGoals] = useState<GoalConfig[]>(initialGoals);
  const [showAddPicker, setShowAddPicker] = useState(false);

  // ─── Mutators ───────────────────────────────────────────────────────────────

  const handleChangeTarget = (index: number, value: string) => {
    const parsed = parseInt(value.replace(/[^0-9]/g, ''), 10);
    const target = isNaN(parsed) ? 0 : parsed;
    setLocalGoals(prev => {
      const next = [...prev];
      const goal = next[index];
      if (!goal) return prev;
      next[index] = { ...goal, target } as GoalConfig;
      return next;
    });
  };

  const handleChangeTargetAge = (index: number, value: string) => {
    const trimmed = value.trim();
    const parsed = trimmed === '' ? undefined : parseInt(trimmed, 10);
    const targetAge = parsed != null && !isNaN(parsed) ? parsed : undefined;
    setLocalGoals(prev => {
      const next = [...prev];
      const goal = next[index];
      if (!goal) return prev;
      if (goal.type === 'netWorthMilestone' || goal.type === 'retirementIncome') {
        next[index] = { ...goal, targetAge } as GoalConfig;
      }
      return next;
    });
  };

  const handleDelete = (index: number) => {
    setLocalGoals(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddGoalType = (type: GoalConfig['type']) => {
    setShowAddPicker(false);
    let newGoal: GoalConfig;
    if (type === 'fi') {
      newGoal = { type: 'fi', target: Math.round(monthlyExpenses * 12 * 25) };
    } else if (type === 'netWorthMilestone') {
      newGoal = { type: 'netWorthMilestone', target: 500_000 };
    } else {
      newGoal = { type: 'retirementIncome', target: Math.round(monthlyExpenses * 12), targetAge: 67 };
    }
    setLocalGoals(prev => [...prev, newGoal]);
  };

  const handleResetToDefaults = () => {
    Alert.alert(
      'Reset to defaults',
      'This will restore the default FI and retirement income goals based on your current expenses.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => setLocalGoals(defaultGoals),
        },
      ],
    );
  };

  const handleSave = () => {
    setGoals(goals);
    navigation.goBack();
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  const existingTypes = new Set(goals.map(g => g.type));

  return (
    <GlassScreen
      header={<ScreenHeader title="Edit Goals" />}
      footer={<Button variant="primary" size="lg" onPress={handleSave}>Save</Button>}
    >
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        <GlassCard>
          {goals.length > 0 ? (
            <>
              <SectionHeader variant="card" title="Your goals" />
              {goals.map((goal, index) => (
                <GoalRow
                  key={`${goal.type}-${index}`}
                  goal={goal}
                  index={index}
                  onChangeTarget={handleChangeTarget}
                  onChangeTargetAge={handleChangeTargetAge}
                  onDelete={handleDelete}
                  isLast={index === goals.length - 1}
                />
              ))}
            </>
          ) : (
            <Text style={[theme.typography.body, { color: theme.colors.text.muted }]}>
              No goals set. Add a goal below, or reset to defaults.
            </Text>
          )}
        </GlassCard>

        <View style={[styles.actions, { gap: theme.spacing.sm }]}>
          <Button variant="secondary" size="sm" onPress={() => setShowAddPicker(true)}>Add goal</Button>
          <Button variant="secondary" size="sm" onPress={handleResetToDefaults}>Reset to defaults</Button>
        </View>

        <GlassCard>
          <SectionHeader variant="card" title="About defaults" />
          <View style={{ gap: theme.spacing.xs }}>
            <Text style={[theme.typography.body, { color: theme.colors.text.secondary }]}>
              Default goals are based on your current monthly expenses ({formatCurrencyFull(monthlyExpenses)}/mo):
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.text.secondary }]}>
              • FI target: {formatCurrencyFull(Math.round(monthlyExpenses * 12 * 25))} (expenses × 300)
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.text.secondary }]}>
              • Retirement income: {formatCurrencyFull(Math.round(monthlyExpenses * 12))}/yr at age 67
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.text.muted }]}>
              Storing no goals reverts to these defaults automatically.
            </Text>
          </View>
        </GlassCard>
      </View>

      <AddGoalSheet
        visible={showAddPicker}
        onSelect={handleAddGoalType}
        onClose={() => setShowAddPicker(false)}
        existingTypes={existingTypes}
      />
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  fieldRow: { flexDirection: 'row', alignItems: 'center' },
  fieldInput: { flex: 0.6 },
  flex: { flex: 1 },
  actions: { flexDirection: 'row' },
});
