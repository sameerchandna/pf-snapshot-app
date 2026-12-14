import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useTabBarClearance } from '../components/glass/useTabBarClearance';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { Swipeable } from 'react-native-gesture-handler';
import ScreenHeader from '../components/ScreenHeader';
import SectionHeader from '../components/SectionHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import ListRow from '../components/ListRow';
import Icon from '../components/Icon';
import ConfirmSheet from '../components/ConfirmSheet';
import SwipeRowContainer from '../components/rows/SwipeRowContainer';
import SwipeAction from '../components/SwipeAction';
import { useSnapshot } from '../context/SnapshotContext';
import { formatCurrencyFull, formatCurrencyFullSigned } from '../ui/formatters';
import { UI_TOLERANCE } from '../constants';
import { selectMonthlySurplus } from '../engines/selectors';
import type { Scenario, ScenarioId } from '../domain/scenario/types';
import { BASELINE_SCENARIO_ID } from '../domain/scenario/types';
import { getScenarios, getActiveScenarioId, setActiveScenarioId, getActiveScenario, deleteScenario } from '../scenarioState';
import { isScenarioTargetValid } from '../domain/scenario/validation';
import { useTheme } from '../ui/theme/useTheme';

// Generate preview text for a scenario
function getScenarioPreviewText(scenario: Scenario, assets: Array<{ id: string; name: string }>, liabilities: Array<{ id: string; name: string }>): string {
  if (scenario.kind === 'FLOW_TO_ASSET') {
    const asset = assets.find(a => a.id === scenario.assetId);
    const assetName = asset ? asset.name : 'Unknown asset';
    return `Adds ${formatCurrencyFull(scenario.amountMonthly)} per month to ${assetName}`;
  }
  if (scenario.kind === 'FLOW_TO_DEBT') {
    const liability = liabilities.find(l => l.id === scenario.liabilityId);
    const liabilityName = liability ? liability.name : 'Unknown loan';
    return `Pays extra ${formatCurrencyFull(scenario.amountMonthly)} per month off ${liabilityName}`;
  }
  return '';
}

const ROW_HEIGHT = 44;

export default function ScenarioManagementScreen() {
  const navigation = useNavigation<any>();
  const { state } = useSnapshot();
  const { theme } = useTheme();
  const [savedScenarios, setSavedScenarios] = useState<Scenario[]>([]);
  const [activeScenarioId, setActiveScenarioIdLocal] = useState<ScenarioId | undefined>(undefined);
  const [pendingDeleteId, setPendingDeleteId] = useState<ScenarioId | null>(null);
  const [openSwipeableId, setOpenSwipeableId] = useState<string | null>(null);
  const swipeableRefs = useRef<Map<string, Swipeable | null>>(new Map());

  // Gate: Check if baseline surplus is negative (over-allocation)
  const baselineSurplus = selectMonthlySurplus(state);
  const isSurplusNegative = baselineSurplus < -UI_TOLERANCE;

  // Load scenarios whenever screen gains focus
  useFocusEffect(
    useCallback(() => {
      async function loadScenarioState() {
        const [scenarios, activeId] = await Promise.all([
          getScenarios(),
          getActiveScenarioId(),
        ]);
        
        // Filter invalid scenarios (targets don't exist in snapshot)
        const validScenarios = scenarios.filter(s => 
          isScenarioTargetValid(s, state.assets, state.liabilities)
        );
        
        // If active scenario is invalid, reset to baseline
        let finalActiveId = activeId;
        if (activeId && activeId !== BASELINE_SCENARIO_ID) {
          const activeScenarioValid = validScenarios.some(s => s.id === activeId);
          if (!activeScenarioValid) {
            console.warn(`Active scenario ${activeId} is invalid (target no longer exists), resetting to baseline`);
            await setActiveScenarioId(BASELINE_SCENARIO_ID);
            finalActiveId = BASELINE_SCENARIO_ID;
          }
        }
        
        setSavedScenarios(validScenarios);
        setActiveScenarioIdLocal(finalActiveId);
      }
      loadScenarioState();
    }, [])
  );

  // Close all swipeables except one
  const closeAllSwipeables = (exceptId?: string) => {
    swipeableRefs.current.forEach((ref, id) => {
      if (id !== exceptId && ref) {
        ref.close();
      }
    });
  };

  // Handle scenario activation (persistence only, no local state updates)
  const handleActivateBaseline = async () => {
    // Gate: Block activation if surplus is negative
    if (isSurplusNegative) {
      return;
    }
    await setActiveScenarioId(undefined);
    navigation.goBack();
  };

  const handleActivateScenario = async (scenarioId: ScenarioId) => {
    // Gate: Block activation if surplus is negative
    if (isSurplusNegative) {
      return;
    }
    await setActiveScenarioId(scenarioId);
    navigation.goBack();
  };

  // Handle edit
  const handleEdit = (scenario: Scenario) => {
    // Guard: baseline cannot be edited
    if (scenario.id === BASELINE_SCENARIO_ID) {
      return;
    }
    closeAllSwipeables();
    navigation.navigate('ScenarioEditor', { scenarioId: scenario.id });
  };

  // Handle delete request
  const handleDeleteRequest = (scenarioId: ScenarioId) => {
    // Guard: baseline cannot be deleted (defensive check)
    if (scenarioId === BASELINE_SCENARIO_ID) {
      return;
    }
    closeAllSwipeables();
    setPendingDeleteId(scenarioId);
  };

  // Cancel delete
  const cancelDelete = () => {
    setPendingDeleteId(null);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!pendingDeleteId) return;

    // Delete scenario (logic-level fallback handles active scenario automatically)
    await deleteScenario(pendingDeleteId);
    
    // Reload scenarios and active ID to reflect any changes
    const [scenarios, activeId] = await Promise.all([
      getScenarios(),
      getActiveScenarioId(),
    ]);
    setSavedScenarios(scenarios);
    setActiveScenarioIdLocal(activeId);

    setPendingDeleteId(null);
  };

  // Render swipe actions (memoized to prevent recreation on every render)
  const renderSwipeActions = useCallback(
    (scenario: Scenario) => {
      const handleEditPress = () => handleEdit(scenario);
      const handleDeletePress = () => handleDeleteRequest(scenario.id);

      return (
        <>
          <SwipeAction
            variant="edit"
            onPress={handleEditPress}
            accessibilityLabel="Edit"
          />
          <SwipeAction
            variant="delete"
            onPress={handleDeletePress}
            accessibilityLabel="Delete"
          />
        </>
      );
    },
    [handleEdit, handleDeleteRequest]
  );

  const activeScenario = useMemo(() => 
    getActiveScenario(savedScenarios, activeScenarioId),
    [savedScenarios, activeScenarioId]
  );

  const clearance = useTabBarClearance();
  const radio = (selected: boolean, disabled = false) => (
    <Icon
      name={selected ? 'radio-button-on' : 'radio-button-off'}
      size="large"
      color={disabled ? theme.colors.text.disabled : selected ? theme.colors.accent.strong : theme.colors.text.muted}
    />
  );
  const listedScenarios = savedScenarios.filter(scenario => scenario.id !== BASELINE_SCENARIO_ID);

  return (
    <GlassScreen
      scroll={false}
      header={<ScreenHeader title="Scenario Management" />}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: clearance, gap: theme.layout.sectionGap }}
        scrollEnabled={openSwipeableId === null}
        onScrollBeginDrag={() => {
          closeAllSwipeables();
          setOpenSwipeableId(null);
        }}
      >
        {isSurplusNegative && (
          <View style={{ backgroundColor: theme.colors.warning.bg, borderRadius: theme.radius.medium, padding: theme.layout.inputPadding }}>
            <Text style={[theme.typography.body, { color: theme.colors.warning.text }]}>
              Monthly surplus is negative ({formatCurrencyFullSigned(baselineSurplus)}). Reduce allocations or expenses before running what-ifs.
            </Text>
          </View>
        )}

        <View>
          <SectionHeader title="Baseline" />
          <GlassCard>
            <ListRow
              title="Baseline"
              subtitle="Default view"
              leading={radio(!activeScenarioId, isSurplusNegative)}
              disabled={isSurplusNegative}
              divider={false}
              onPress={handleActivateBaseline}
            />
          </GlassCard>
        </View>

        <View>
          <SectionHeader title="Scenarios" />
          <GlassCard padding="none">
            <View style={{ paddingHorizontal: theme.layout.cardPadding }}>
              {listedScenarios.length === 0 ? (
                <ListRow title="No scenarios yet" />
              ) : (
                listedScenarios.map(scenario => {
                  const isActive = activeScenarioId === scenario.id;
                  return (
                    <SwipeRowContainer
                      key={scenario.id}
                      swipeableRef={(ref: Swipeable | null) => {
                        if (ref) swipeableRefs.current.set(scenario.id, ref);
                        else swipeableRefs.current.delete(scenario.id);
                      }}
                      rightActions={renderSwipeActions(scenario)}
                      onSwipeableWillOpen={() => {
                        closeAllSwipeables(scenario.id);
                        setOpenSwipeableId(scenario.id);
                      }}
                      onSwipeableOpen={() => setOpenSwipeableId(scenario.id)}
                      onSwipeableClose={() => {
                        if (openSwipeableId === scenario.id) setOpenSwipeableId(null);
                      }}
                    >
                      <ListRow
                        title={scenario.name}
                        subtitle={getScenarioPreviewText(scenario, state.assets, state.liabilities)}
                        leading={radio(isActive, isSurplusNegative)}
                        disabled={isSurplusNegative}
                        onPress={() => handleActivateScenario(scenario.id)}
                      />
                    </SwipeRowContainer>
                  );
                })
              )}
              <ListRow
                title="+ Create Scenario"
                disabled={isSurplusNegative}
                divider={false}
                onPress={() => navigation.navigate('ScenarioEditor', { scenarioId: undefined })}
              />
            </View>
          </GlassCard>
        </View>
      </ScrollView>

      <ConfirmSheet visible={!!pendingDeleteId} title="Delete scenario?" onConfirm={confirmDelete} onCancel={cancelDelete} />
    </GlassScreen>
  );
}
