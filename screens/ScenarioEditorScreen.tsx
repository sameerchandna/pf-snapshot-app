import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import SectionHeader from '../components/SectionHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import FormField from '../components/FormField';
import ErrorBanner from '../components/ErrorBanner';
import PickerField from '../components/PickerField';
import ListRow from '../components/ListRow';
import Icon from '../components/Icon';
import EducationBox from '../components/EducationBox';
import Button from '../components/Button';
import { useSnapshot } from '../context/SnapshotContext';
import { formatCurrencyFull, formatCurrencyFullSigned } from '../ui/formatters';
import { UI_TOLERANCE } from '../constants';
import { selectMonthlySurplus } from '../engines/selectors';
import type { Scenario, ScenarioId, ScenarioKind, FlowToAssetScenario, FlowToDebtScenario } from '../domain/scenario/types';
import { BASELINE_SCENARIO_ID } from '../domain/scenario/types';
import { validateScenario } from '../domain/scenario/validation';
import { getScenarios, saveScenario, setActiveScenarioId } from '../scenarioState';
import { useTheme } from '../ui/theme/useTheme';

type RouteParams = {
  scenarioId?: ScenarioId;
};

// Generate preview text for a scenario
function getScenarioPreviewText(
  kind: ScenarioKind | null,
  assetId: string | null,
  liabilityId: string | null,
  amountMonthly: number,
  assets: Array<{ id: string; name: string }>,
  liabilities: Array<{ id: string; name: string }>
): string {
  if (!kind || amountMonthly <= 0) return '';

  if (kind === 'FLOW_TO_ASSET' && assetId) {
    const asset = assets.find(a => a.id === assetId);
    const assetName = asset ? asset.name : 'Unknown asset';
    return `This scenario adds ${formatCurrencyFull(amountMonthly)} per month to your ${assetName} contributions.`;
  }

  if (kind === 'FLOW_TO_DEBT' && liabilityId) {
    const liability = liabilities.find(l => l.id === liabilityId);
    const liabilityName = liability ? liability.name : 'Unknown loan';
    return `This scenario pays an extra ${formatCurrencyFull(amountMonthly)} per month off your ${liabilityName}.`;
  }

  return '';
}

export default function ScenarioEditorScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { state } = useSnapshot();
  const { theme } = useTheme();
  const params = (route.params as RouteParams) || {};
  const isEdit = params.scenarioId !== undefined;

  // Load existing scenario if editing
  const [existingScenario, setExistingScenario] = useState<Scenario | null>(null);
  const [scenarioKind, setScenarioKind] = useState<ScenarioKind | null>(null);
  const [name, setName] = useState<string>('');
  const [assetId, setAssetId] = useState<string | null>(null);
  const [liabilityId, setLiabilityId] = useState<string | null>(null);
  const [amountMonthly, setAmountMonthly] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Load scenario if editing
  useEffect(() => {
    async function loadScenario() {
      if (isEdit && params.scenarioId) {
        // Guard: baseline cannot be edited
        if (params.scenarioId === BASELINE_SCENARIO_ID) {
          navigation.goBack();
          return;
        }
        const scenarios = await getScenarios();
        const scenario = scenarios.find(s => s.id === params.scenarioId);
        if (scenario) {
          setExistingScenario(scenario);
          setScenarioKind(scenario.kind);
          setName(scenario.name);
          if (scenario.kind === 'FLOW_TO_ASSET') {
            setAssetId(scenario.assetId);
            setAmountMonthly(String(scenario.amountMonthly));
          } else if (scenario.kind === 'FLOW_TO_DEBT') {
            setLiabilityId(scenario.liabilityId);
            setAmountMonthly(String(scenario.amountMonthly));
          }
        }
      }
    }
    loadScenario();
  }, [isEdit, params.scenarioId, navigation]);

  // Lock kind after initial selection (for edit mode)
  const kindLocked = isEdit && existingScenario !== null;

  // Gate: Check if baseline surplus is negative (over-allocation)
  const baselineSurplus = selectMonthlySurplus(state);
  const isSurplusNegative = baselineSurplus < -UI_TOLERANCE;

  // Filter to only loan liabilities
  const loanLiabilities = useMemo(() => {
    return state.liabilities.filter(l => l.kind === 'loan');
  }, [state.liabilities]);

  // Preview text
  const previewText = useMemo(() => {
    return getScenarioPreviewText(scenarioKind, assetId, liabilityId, parseFloat(amountMonthly) || 0, state.assets, loanLiabilities);
  }, [scenarioKind, assetId, liabilityId, amountMonthly, state.assets, loanLiabilities]);

  // Handle save
  const handleSave = async () => {
    setErrorMessage('');

    // Validate kind is selected
    if (!scenarioKind) {
      setErrorMessage('Please select a scenario type');
      return;
    }

    // Validate name
    if (!name.trim()) {
      setErrorMessage('Please enter a scenario name');
      return;
    }

    // Validate asset/liability selection
    if (scenarioKind === 'FLOW_TO_ASSET' && !assetId) {
      setErrorMessage('Please select an asset');
      return;
    }
    if (scenarioKind === 'FLOW_TO_DEBT' && !liabilityId) {
      setErrorMessage('Please select a loan');
      return;
    }

    // Validate amount
    const amount = parseFloat(amountMonthly);
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage('Please enter a valid monthly amount greater than 0');
      return;
    }

    // Create scenario object
    const scenarioId = isEdit && existingScenario ? existingScenario.id : `scenario_${Date.now()}`;
    let scenario: Scenario;

    if (scenarioKind === 'FLOW_TO_ASSET') {
      scenario = {
        id: scenarioId,
        name: name.trim(),
        kind: 'FLOW_TO_ASSET',
        assetId: assetId!,
        amountMonthly: amount,
      } as FlowToAssetScenario;
    } else {
      scenario = {
        id: scenarioId,
        name: name.trim(),
        kind: 'FLOW_TO_DEBT',
        liabilityId: liabilityId!,
        amountMonthly: amount,
      } as FlowToDebtScenario;
    }

    // Validate using domain validation
    const validation = validateScenario(scenario);
    if (!validation.ok) {
      setErrorMessage(validation.errors.join(', '));
      return;
    }

    // Save scenario
    try {
      await saveScenario(scenario);
      // Auto-activate and navigate back (only on create, preserve active on edit)
      // Gate: Do not auto-activate if baseline surplus is negative
      if (!isEdit && !isSurplusNegative) {
        await setActiveScenarioId(scenario.id);
      }
      navigation.navigate('ProjectionResults');
    } catch (error) {
      console.error('Failed to save scenario:', error);
      setErrorMessage('Failed to save scenario. Please try again.');
    }
  };

  // Handle cancel
  const handleCancel = () => {
    navigation.goBack();
  };

  const kindOptions: { kind: 'FLOW_TO_ASSET' | 'FLOW_TO_DEBT'; label: string; onSelect: () => void }[] = [
    { kind: 'FLOW_TO_ASSET', label: 'Invest more in an asset', onSelect: () => { setScenarioKind('FLOW_TO_ASSET'); setLiabilityId(null); } },
    { kind: 'FLOW_TO_DEBT', label: 'Pay down debt faster', onSelect: () => { setScenarioKind('FLOW_TO_DEBT'); setAssetId(null); } },
  ];

  return (
    <GlassScreen
      header={<ScreenHeader title={isEdit ? 'Edit Scenario' : 'New Scenario'} />}
      footer={
        <View style={[styles.actionsRow, { gap: theme.spacing.sm }]}>
          <View style={styles.flex}><Button variant="secondary" size="lg" onPress={handleCancel}>Cancel</Button></View>
          <View style={styles.flex}><Button variant="primary" size="lg" onPress={handleSave}>Save</Button></View>
        </View>
      }
    >
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        <EducationBox
          lines={[
            'Scenarios let you explore "what if" changes to your financial plan.',
            'They modify how you allocate available cash each month.',
          ]}
        />

        {isSurplusNegative && (
          <View
            style={{
              backgroundColor: theme.colors.warning.bg,
              borderRadius: theme.radius.medium,
              padding: theme.layout.inputPadding,
            }}
          >
            <Text style={[theme.typography.body, { color: theme.colors.warning.text }]}>
              Monthly surplus is negative ({formatCurrencyFullSigned(baselineSurplus)}). Reduce allocations or expenses before running what-ifs.
            </Text>
          </View>
        )}

        <View>
          <SectionHeader title="Scenario Type" />
          <GlassCard>
            {kindLocked ? (
              <Text style={[theme.typography.rowValue, { color: theme.colors.text.secondary }]}>
                {existingScenario?.kind === 'FLOW_TO_ASSET' ? 'Invest more in an asset' : 'Pay down debt faster'}
              </Text>
            ) : (
              kindOptions.map((opt, i) => {
                const selected = scenarioKind === opt.kind;
                return (
                  <ListRow
                    key={opt.kind}
                    title={opt.label}
                    divider={i < kindOptions.length - 1}
                    onPress={opt.onSelect}
                    leading={
                      <Icon
                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                        size="large"
                        color={selected ? theme.colors.accent.strong : theme.colors.text.muted}
                      />
                    }
                  />
                );
              })
            )}
          </GlassCard>
        </View>

        {scenarioKind && (
          <View>
            <SectionHeader title="Scenario Details" />
            {errorMessage ? <ErrorBanner title="Can't save" message={errorMessage} /> : null}
            <GlassCard>
              <View style={{ gap: theme.layout.cardGap }}>
                <FormField
                  label="Name"
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Extra investing"
                  autoCapitalize="sentences"
                  autoCorrect={false}
                />

                {scenarioKind === 'FLOW_TO_ASSET' ? (
                  <View style={{ gap: theme.spacing.xs }}>
                    <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>Asset</Text>
                    <PickerField
                      value={assetId}
                      items={state.assets}
                      placeholder="Select asset"
                      title="Select asset"
                      unknownLabel="Unknown asset"
                      emptyText="No assets available"
                      onChange={setAssetId}
                    />
                  </View>
                ) : (
                  <View style={{ gap: theme.spacing.xs }}>
                    <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>Loan</Text>
                    <PickerField
                      value={liabilityId}
                      items={loanLiabilities}
                      placeholder="Select loan"
                      title="Select loan"
                      unknownLabel="Unknown loan"
                      emptyText="No loans available"
                      onChange={setLiabilityId}
                    />
                  </View>
                )}

                <FormField
                  label={scenarioKind === 'FLOW_TO_ASSET' ? 'Monthly amount (£)' : 'Monthly overpayment (£)'}
                  value={amountMonthly}
                  onChangeText={setAmountMonthly}
                  placeholder="0"
                  keyboardType="numeric"
                />

                {previewText ? (
                  <Text style={[theme.typography.body, { color: theme.colors.text.legend }]}>{previewText}</Text>
                ) : null}
              </View>
            </GlassCard>
          </View>
        )}
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  actionsRow: { flexDirection: 'row' },
  flex: { flex: 1 },
});
