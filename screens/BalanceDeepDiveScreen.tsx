import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Icon from '../components/Icon';
import { useNavigation, useRoute } from '@react-navigation/native';

import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import GlassSheet from '../components/glass/GlassSheet';
import GlassLineChart, { type ChartMarker, type ChartSeries } from '../components/charts/GlassLineChart';
import SectionHeader from '../components/SectionHeader';
import ListRow from '../components/ListRow';
import StatTile from '../components/StatTile';
import { Legend } from '../components/ProportionBar';
import ControlBar from '../components/ControlBar';
import { useTheme } from '../ui/theme/useTheme';
import { useSnapshot } from '../context/SnapshotContext';
import { buildProjectionInputsFromState } from '../projection/buildProjectionInputs';
import { applyScenarioToProjectionInputs } from '../projection/applyScenarioToInputs';
import { computeSingleAssetTimeSeries, computeSingleLiabilityTimeSeries } from '../engines/projectionEngine';
import { getActiveScenario, getScenarios, getActiveScenarioId } from '../scenarioState';
import { ATTRIBUTION_TOLERANCE } from '../constants';
import { formatCurrencyCompact, formatPercent } from '../ui/formatters';
import { niceTicks } from '../ui/charts/geometry';
import { generateSavingsInsights, generateMortgageInsights, type BalanceInsight } from '../engines/balanceInsights';
import SavingsEducationOverlay from '../components/SavingsEducationOverlay';
import MortgageEducationOverlay from '../components/MortgageEducationOverlay';
import Divider from '../components/Divider';

type RouteParams = {
  itemId?: string;
};

// Phase 5.9: Highlight state for insight ↔ chart linking
type HighlightSeries =
  | 'contributions'
  | 'growth'
  | 'balance'
  | 'principal'
  | 'interest';

type ActiveHighlight = {
  insightId: string;
  series: HighlightSeries;
  ageStart: number;
  ageEnd: number;
} | null;

export default function BalanceDeepDiveScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { state } = useSnapshot();
  const { itemId } = (route.params ?? {}) as RouteParams;

  const [itemPickerOpen, setItemPickerOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(itemId ?? null);
  
  // Age selection state (matching ProjectionResultsScreen pattern)
  const [selectedAge, setSelectedAge] = useState<number>(state.projection.currentAge ?? 30);
  const [ageSelectorOpen, setAgeSelectorOpen] = useState(false);

  // Phase 5.8: Educational overlay state (session-only, no persistence)
  // Overlays are separate from insights: overlays explain concepts, insights explain data
  // Only one overlay can be open at a time, and overlays close when item type changes
  const [savingsEducationOpen, setSavingsEducationOpen] = useState(false);
  const [mortgageEducationOpen, setMortgageEducationOpen] = useState(false);

  // Phase 5.9: Transient highlight state for insight ↔ chart linking
  // UI-only, no persistence, no state mutation
  const [activeHighlight, setActiveHighlight] = useState<ActiveHighlight>(null);

  // Filter to savings assets only (exclude SYSTEM_CASH and inactive assets)
  const savingsAssets = useMemo(() => {
    if (!Array.isArray(state.assets)) return [];
    return state.assets.filter(a => a.isActive !== false);
  }, [state.assets]);

  // Resolve item name from itemId (gracefully handle missing/invalid)
  const itemName = useMemo(() => {
    if (!selectedItemId) return 'Select item';
    
    // Try to find in assets (guard against undefined)
    if (Array.isArray(state.assets)) {
      const asset = state.assets.find(a => a.id === selectedItemId);
      if (asset) return asset.name;
    }
    
    // Try to find in liabilities (guard against undefined)
    if (Array.isArray(state.liabilities)) {
      const liability = state.liabilities.find(l => l.id === selectedItemId);
      if (liability) return liability.name;
    }
    
    return 'Unknown item';
  }, [selectedItemId, state.assets, state.liabilities]);

  // Build metadata subtitle for selected item
  const itemMetadata = useMemo(() => {
    if (!selectedItemId) return null;
    
    // Check if it's a savings asset
    const asset = savingsAssets.find(a => a.id === selectedItemId);
    if (asset) {
      const parts: string[] = [];
      
      // 1. Asset type from group
      const group = Array.isArray(state.assetGroups) 
        ? state.assetGroups.find(g => g.id === asset.groupId)
        : null;
      if (group) {
        parts.push(group.name);
      }
      
      // 2. Interest rate
      if (typeof asset.annualGrowthRatePct === 'number' && Number.isFinite(asset.annualGrowthRatePct) && asset.annualGrowthRatePct > 0) {
        parts.push(formatPercent(asset.annualGrowthRatePct));
      }
      
      // 3. Contribution cadence (if applicable)
      const hasContribution = Array.isArray(state.assetContributions) 
        && state.assetContributions.some(c => c.assetId === asset.id && c.amountMonthly > 0);
      if (hasContribution) {
        parts.push('Monthly');
      }
      
      // 4. Current balance
      parts.push(formatCurrencyCompact(asset.balance));
      
      return parts.length > 0 ? parts.join(' · ') : null;
    }
    
    // Check if it's a mortgage/loan liability
    if (Array.isArray(state.liabilities)) {
      const liability = state.liabilities.find(l => l.id === selectedItemId);
      if (liability && liability.kind === 'loan') {
        const parts: string[] = [];
        
        // 1. Liability type
        if (liability.loanTemplate === 'mortgage') {
          parts.push('Mortgage');
        } else {
          parts.push('Loan');
        }
        
        // 2. Interest rate
        if (typeof liability.annualInterestRatePct === 'number' && Number.isFinite(liability.annualInterestRatePct)) {
          parts.push(formatPercent(liability.annualInterestRatePct));
        }
        
        // 3. Remaining term
        if (typeof liability.remainingTermYears === 'number' && Number.isFinite(liability.remainingTermYears)) {
          parts.push(`${liability.remainingTermYears}y`);
        }
        
        // 4. Remaining balance
        parts.push(formatCurrencyCompact(liability.balance));
        
        return parts.length > 0 ? parts.join(' · ') : null;
      }
    }
    
    return null;
  }, [selectedItemId, savingsAssets, state.assetGroups, state.assetContributions, state.liabilities]);

  // Determine item subtype (fallback for display)
  const itemSubtype = useMemo(() => {
    if (!selectedItemId) return 'Select an item to view details';
    
    const asset = savingsAssets.find(a => a.id === selectedItemId);
    if (asset) return 'Savings Asset';
    
    if (Array.isArray(state.liabilities)) {
      const liability = state.liabilities.find(l => l.id === selectedItemId);
      if (liability) {
        if (liability.kind === 'loan') return 'Mortgage / Loan';
        return 'Liability';
      }
    }
    
    return 'Unknown type';
  }, [selectedItemId, savingsAssets, state.liabilities]);

  // Check if selected item is a savings asset
  const isSavingsAsset = useMemo(() => {
    if (!selectedItemId) return false;
    return savingsAssets.some(a => a.id === selectedItemId);
  }, [selectedItemId, savingsAssets]);

  // Check if selected item is a mortgage/loan liability
  const isMortgageLiability = useMemo(() => {
    if (!selectedItemId) return false;
    if (!Array.isArray(state.liabilities)) return false;
    const liability = state.liabilities.find(l => l.id === selectedItemId);
    return liability?.kind === 'loan';
  }, [selectedItemId, state.liabilities]);

  // Load scenario state (match ProjectionResultsScreen pattern)
  const [savedScenarios, setSavedScenarios] = useState<import('../domain/scenario/types').Scenario[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<import('../domain/scenario/types').ScenarioId | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    
    const loadScenarioState = async () => {
      try {
        const scenarios = await getScenarios();
        const activeId = await getActiveScenarioId();
        if (mounted) {
          // Ensure scenarios is always an array
          setSavedScenarios(Array.isArray(scenarios) ? scenarios : []);
          setActiveScenarioId(activeId);
        }
      } catch (error) {
        if (__DEV__) {
          console.error('[BalanceDeepDive] Error loading scenario state:', error);
        }
        if (mounted) {
          // On error, ensure we have an empty array
          setSavedScenarios([]);
          setActiveScenarioId(undefined);
        }
      }
    };
    
    loadScenarioState();
    
    return () => {
      mounted = false;
    };
  }, [state.assets, state.liabilities]);

  // Resolve active scenario (ensure savedScenarios is always an array)
  const activeScenario = useMemo(() => {
    const scenarios = Array.isArray(savedScenarios) ? savedScenarios : [];
    return getActiveScenario(scenarios, activeScenarioId);
  }, [savedScenarios, activeScenarioId]);

  // Build projection inputs and compute time series for selected savings asset
  const assetTimeSeries = useMemo(() => {
    if (!isSavingsAsset || !selectedItemId) return null;

    try {
      // Build baseline projection inputs
      const baselineInputs = buildProjectionInputsFromState(state);
      
      // Apply active scenario to inputs
      const scenarioInputs = applyScenarioToProjectionInputs(baselineInputs, activeScenario, state);
      
      // Compute time series for selected asset
      const series = computeSingleAssetTimeSeries(scenarioInputs, selectedItemId);
      
      return series.length > 0 ? series : null;
    } catch (error) {
      if (__DEV__) {
        console.error('[BalanceDeepDive] Error computing asset time series:', error);
      }
      return null;
    }
  }, [isSavingsAsset, selectedItemId, state, activeScenario]);

  // Build projection inputs and compute time series for selected mortgage/loan liability
  const liabilityTimeSeries = useMemo(() => {
    if (!isMortgageLiability || !selectedItemId) return null;

    try {
      // Build baseline projection inputs
      const baselineInputs = buildProjectionInputsFromState(state);
      
      // Apply active scenario to inputs
      const scenarioInputs = applyScenarioToProjectionInputs(baselineInputs, activeScenario, state);
      
      // Compute time series for selected liability
      const series = computeSingleLiabilityTimeSeries(scenarioInputs, selectedItemId);
      
      return series.length > 0 ? series : null;
    } catch (error) {
      if (__DEV__) {
        console.error('[BalanceDeepDive] Error computing liability time series:', error);
      }
      return null;
    }
  }, [isMortgageLiability, selectedItemId, state, activeScenario]);

  // Validate reconciliation
  const reconciliationValid = useMemo(() => {
    if (!assetTimeSeries || assetTimeSeries.length === 0) return true; // No data to validate
    
    const firstPoint = assetTimeSeries[0];
    const lastPoint = assetTimeSeries[assetTimeSeries.length - 1];
    
    const startingBalance = firstPoint.balance;
    const totalContributions = lastPoint.cumulativeContributions;
    const totalGrowth = lastPoint.cumulativeGrowth;
    const endingBalance = lastPoint.balance;
    
    // Reconciliation: endingBalance ≈ startingBalance + totalContributions + totalGrowth
    const expectedEndingBalance = startingBalance + totalContributions + totalGrowth;
    const delta = Math.abs(endingBalance - expectedEndingBalance);
    
    if (delta > ATTRIBUTION_TOLERANCE) {
      if (__DEV__) {
        console.error(
          '[BalanceDeepDive] Reconciliation failed:',
          {
            endingBalance,
            expectedEndingBalance,
            delta,
            tolerance: ATTRIBUTION_TOLERANCE,
            startingBalance,
            totalContributions,
            totalGrowth,
          }
        );
      }
      return false;
    }
    
    return true;
  }, [assetTimeSeries]);

  // Build balance breakdown for savings asset (at selected age)
  const savingsBreakdown = useMemo(() => {
    if (!assetTimeSeries || assetTimeSeries.length === 0) return null;
    
    // Find point at selected age
    const selectedAgeIndex = assetTimeSeries.findIndex(p => Math.floor(p.age) >= selectedAge);
    const point = selectedAgeIndex >= 0 
      ? assetTimeSeries[selectedAgeIndex] 
      : assetTimeSeries[assetTimeSeries.length - 1];
    
    const firstPoint = assetTimeSeries[0];
    
    const initialBalance = firstPoint.balance;
    const contributions = point.cumulativeContributions;
    const growth = point.cumulativeGrowth;
    const totalBalance = point.balance; // Absolute balance at selected age
    
    // Calculate percentages relative to total balance
    const calculatePercent = (value: number, total: number): string => {
      if (Math.abs(total) < 0.01) return '—';
      return formatPercent((value / total) * 100);
    };
    
    return {
      headline: totalBalance,
      rows: [
        {
          label: 'Initial balance',
          value: initialBalance,
          percent: calculatePercent(initialBalance, totalBalance),
          color: theme.colors.text.secondary, // Neutral styling
        },
        {
          label: 'Additional contributions',
          value: contributions,
          percent: calculatePercent(contributions, totalBalance),
          color: theme.colors.segments[0],
        },
        {
          label: 'Growth',
          value: growth,
          percent: calculatePercent(growth, totalBalance),
          color: theme.colors.segments[1],
        },
      ],
    };
  }, [assetTimeSeries, selectedAge, theme]);

  // Detect payoff moment for mortgage/loan liability
  const payoffMoment = useMemo(() => {
    if (!liabilityTimeSeries || liabilityTimeSeries.length === 0) return null;
    
    const payoffPoint = liabilityTimeSeries.find(p => p.balance <= ATTRIBUTION_TOLERANCE);
    if (payoffPoint) {
      return {
        age: payoffPoint.age,
        balance: payoffPoint.balance,
      };
    }
    return null;
  }, [liabilityTimeSeries]);

  // Validate reconciliation for mortgage/loan liability
  const liabilityReconciliationValid = useMemo(() => {
    if (!liabilityTimeSeries || liabilityTimeSeries.length === 0) return true; // No data to validate
    
    const firstPoint = liabilityTimeSeries[0];
    const lastPoint = liabilityTimeSeries[liabilityTimeSeries.length - 1];
    
    const startingBalance = firstPoint.balance;
    const remainingBalance = lastPoint.balance;
    const totalPrincipalPaid = lastPoint.cumulativePrincipalPaid;
    
    // Reconciliation: startingBalance ≈ remainingBalance + cumulativePrincipalPaid
    const expectedStartingBalance = remainingBalance + totalPrincipalPaid;
    const delta = Math.abs(startingBalance - expectedStartingBalance);
    
    if (delta > ATTRIBUTION_TOLERANCE) {
      if (__DEV__) {
        console.error(
          '[BalanceDeepDive] Liability reconciliation failed:',
          {
            startingBalance,
            remainingBalance,
            totalPrincipalPaid,
            expectedStartingBalance,
            delta,
            tolerance: ATTRIBUTION_TOLERANCE,
          }
        );
      }
      return false;
    }
    
    return true;
  }, [liabilityTimeSeries]);

  // Build balance breakdown for mortgage/loan liability (at selected age)
  const mortgageBreakdown = useMemo(() => {
    if (!liabilityTimeSeries || liabilityTimeSeries.length === 0) return null;
    
    // Find point at selected age
    const selectedAgeIndex = liabilityTimeSeries.findIndex(p => Math.floor(p.age) >= selectedAge);
    const point = selectedAgeIndex >= 0 
      ? liabilityTimeSeries[selectedAgeIndex] 
      : liabilityTimeSeries[liabilityTimeSeries.length - 1];
    
    const firstPoint = liabilityTimeSeries[0];
    
    const originalBalance = firstPoint.balance;
    const principalPaid = point.cumulativePrincipalPaid;
    const interestPaid = point.cumulativeInterestPaid;
    const remainingBalance = point.balance;
    
    // Calculate percentages relative to original balance
    const calculatePercent = (value: number, total: number): string => {
      if (Math.abs(total) < 0.01) return '—';
      return formatPercent((value / total) * 100);
    };
    
    return {
      headline: remainingBalance,
      rows: [
        {
          label: 'Initial balance',
          value: remainingBalance,
          percent: calculatePercent(remainingBalance, originalBalance),
          color: theme.colors.text.secondary, // Neutral styling
        },
        {
          label: 'Principal repaid',
          value: principalPaid,
          percent: calculatePercent(principalPaid, originalBalance),
          color: theme.colors.segments[0],
        },
        {
          label: 'Interest paid',
          value: interestPaid,
          percent: calculatePercent(interestPaid, originalBalance),
          color: theme.colors.segments[1],
        },
      ],
    };
  }, [liabilityTimeSeries, selectedAge, theme]);

  // Generate balance insights for savings asset
  const savingsInsights = useMemo(() => {
    if (!assetTimeSeries || assetTimeSeries.length === 0) return [];
    return generateSavingsInsights(assetTimeSeries, selectedAge);
  }, [assetTimeSeries, selectedAge]);

  // Generate balance insights for mortgage/loan liability
  const mortgageInsights = useMemo(() => {
    if (!liabilityTimeSeries || liabilityTimeSeries.length === 0) return [];
    return generateMortgageInsights(liabilityTimeSeries, selectedAge);
  }, [liabilityTimeSeries, selectedAge]);

  // Phase 5.9: Handle insight press to set highlight state
  // Derives age range from chartRef without recomputing projection
  const handleInsightPress = useCallback((insight: BalanceInsight) => {
    // If same insight is already active, clear highlight
    if (activeHighlight?.insightId === insight.id) {
      setActiveHighlight(null);
      return;
    }

    // Derive ageStart and ageEnd from chartRef
    let ageStart: number;
    let ageEnd: number;

    const chartRef = insight.chartRef;
    const timeSeries = isSavingsAsset ? assetTimeSeries : liabilityTimeSeries;

    if (!timeSeries || timeSeries.length === 0) {
      // Fallback to insight.age if no time series available
      ageStart = insight.age;
      ageEnd = insight.age;
    } else if (
      chartRef.rangeStartIndex !== undefined &&
      chartRef.rangeEndIndex !== undefined &&
      chartRef.rangeStartIndex >= 0 &&
      chartRef.rangeEndIndex < timeSeries.length
    ) {
      // Use explicit range from chartRef
      ageStart = timeSeries[chartRef.rangeStartIndex].age;
      ageEnd = timeSeries[chartRef.rangeEndIndex].age;
    } else if (
      chartRef.pointIndex !== undefined &&
      chartRef.pointIndex >= 0 &&
      chartRef.pointIndex < timeSeries.length
    ) {
      // Create narrow window (±1 year) around pointIndex
      const pointAge = timeSeries[chartRef.pointIndex].age;
      ageStart = Math.max(timeSeries[0].age, pointAge - 1);
      ageEnd = Math.min(timeSeries[timeSeries.length - 1].age, pointAge + 1);
    } else {
      // Fallback to insight.age
      ageStart = insight.age;
      ageEnd = insight.age;
    }

    setActiveHighlight({
      insightId: insight.id,
      series: chartRef.series as HighlightSeries,
      ageStart,
      ageEnd,
    });
  }, [activeHighlight, isSavingsAsset, assetTimeSeries, liabilityTimeSeries]);

  // Prepare chart data for stacked area chart (savings asset)
  const chartData = useMemo(() => {
    if (!assetTimeSeries || assetTimeSeries.length === 0 || !reconciliationValid) return null;
    
    // Get starting balance as baseline offset
    const startingBalance = assetTimeSeries[0].balance;
    
    // Prepare data for VictoryArea (contributions and growth stacked on top of starting balance)
    // VictoryStack automatically stacks areas, so:
    // - Bottom layer: contributions (y = startingBalance + cumulativeContributions)
    // - Top layer: growth (y = cumulativeGrowth, stacked on top of contributions)
    // The top of the stack represents absolute balance: startingBalance + contributions + growth
    const contributionsData = assetTimeSeries.map(point => ({
      x: point.age,
      y: startingBalance + point.cumulativeContributions,
    }));
    
    const growthData = assetTimeSeries.map(point => ({
      x: point.age,
      y: point.cumulativeGrowth,
    }));
    
    // Calculate domain for Y axis (include absolute balance values)
    // Top of stack = startingBalance + contributions + growth = absolute balance
    const allYValues = assetTimeSeries.flatMap(p => [
      startingBalance, // Baseline
      startingBalance + p.cumulativeContributions, // Contributions layer top
      startingBalance + p.cumulativeContributions + p.cumulativeGrowth, // Absolute balance (top of stack)
      p.balance, // Explicit balance value for domain calculation
    ]);
    const yMin = Math.min(0, ...allYValues);
    const yMax = Math.max(...allYValues);
    
    return {
      contributionsData,
      growthData,
      yMin,
      yMax,
    };
  }, [assetTimeSeries, reconciliationValid]);

  // Prepare chart data for mortgage/loan liability (balance line + stacked areas)
  const mortgageChartData = useMemo(() => {
    if (!liabilityTimeSeries || liabilityTimeSeries.length === 0 || !liabilityReconciliationValid) return null;
    
    // Truncate at payoff if detected
    const truncatedSeries = payoffMoment
      ? liabilityTimeSeries.filter(p => p.age <= payoffMoment.age)
      : liabilityTimeSeries;
    
    const balanceData = truncatedSeries.map(p => ({ x: p.age, y: p.balance }));
    const principalData = truncatedSeries.map(p => ({ x: p.age, y: p.cumulativePrincipalPaid }));
    const interestData = truncatedSeries.map(p => ({ x: p.age, y: p.cumulativeInterestPaid }));
    
    // Calculate Y domain
    const allYValues = truncatedSeries.flatMap(p => [
      p.balance,
      p.cumulativePrincipalPaid,
      p.cumulativePrincipalPaid + p.cumulativeInterestPaid,
    ]);
    const yMin = 0;
    const yMax = Math.max(...allYValues, 0);
    
    return {
      balanceData,
      principalData,
      interestData,
      yMin,
      yMax,
    };
  }, [liabilityTimeSeries, liabilityReconciliationValid, payoffMoment]);

  // Insight ↔ chart linking: de-emphasise every series except the highlighted one.
  const emphasisFor = useCallback(
    (series: HighlightSeries): ChartSeries['emphasis'] => (activeHighlight && activeHighlight.series !== series ? 'dim' : 'normal'),
    [activeHighlight],
  );
  const handleScrubAge = useCallback((age: number) => {
    if (activeHighlight) setActiveHighlight(null);
    setSelectedAge(Math.round(age));
  }, [activeHighlight]);

  // Get current age from projection settings
  const currentAge = useMemo(() => {
    return state.projection.currentAge ?? 30;
  }, [state.projection.currentAge]);

  // Sync selectedAge when endAge changes (matching ProjectionResultsScreen pattern)
  useEffect(() => {
    if (selectedAge > (state.projection.endAge ?? 100)) {
      setSelectedAge(state.projection.endAge ?? 100);
    }
  }, [state.projection.endAge, selectedAge]);

  // Combined list of savings assets and mortgage/loan liabilities for dropdown
  const allItems = useMemo(() => {
    const savingsAssetItems = savingsAssets.map(a => ({ id: a.id, name: a.name, type: 'asset' as const }));
    const realLiabilities = Array.isArray(state.liabilities)
      ? state.liabilities
          .filter(l => l.isActive !== false && l.kind === 'loan')
          .map(l => ({ id: l.id, name: l.name, type: 'liability' as const }))
      : [];
    return [...savingsAssetItems, ...realLiabilities];
  }, [savingsAssets, state.liabilities]);

  const handleSelectItem = (id: string) => {
    setSelectedItemId(id);
    setItemPickerOpen(false);
    // Phase 5.8: Close any open educational overlay when item type changes
    // This ensures only one overlay is open and overlays match the selected item type
    setSavingsEducationOpen(false);
    setMortgageEducationOpen(false);
    // Phase 5.9: Clear highlight on item selection change
    setActiveHighlight(null);
  };

  // Phase 5.8: Handle educational overlay toggles
  // Overlays are passive and optional - user controls visibility
  // No state mutation, no Snapshot/Projection/Scenario interaction
  const handleToggleSavingsEducation = () => {
    setSavingsEducationOpen(!savingsEducationOpen);
    // Ensure only one overlay is open at a time
    if (!savingsEducationOpen) {
      setMortgageEducationOpen(false);
    }
  };

  const handleToggleMortgageEducation = () => {
    setMortgageEducationOpen(!mortgageEducationOpen);
    // Ensure only one overlay is open at a time
    if (!mortgageEducationOpen) {
      setSavingsEducationOpen(false);
    }
  };

  const savingsSeries: ChartSeries[] = chartData
    ? [
        { id: 'contributions', kind: 'area', stackGroup: 'balance', points: chartData.contributionsData, emphasis: emphasisFor('contributions') },
        { id: 'growth', kind: 'area', stackGroup: 'balance', points: chartData.growthData, emphasis: emphasisFor('growth') },
      ]
    : [];
  const mortgageSeries: ChartSeries[] = mortgageChartData
    ? [
        { id: 'principal', kind: 'area', stackGroup: 'paid', points: mortgageChartData.principalData, emphasis: emphasisFor('principal') },
        { id: 'interest', kind: 'area', stackGroup: 'paid', points: mortgageChartData.interestData, emphasis: emphasisFor('interest') },
        { id: 'balance', kind: 'primary', area: false, points: mortgageChartData.balanceData, emphasis: emphasisFor('balance') },
      ]
    : [];
  const payoffMarkers: ChartMarker[] = payoffMoment ? [{ x: payoffMoment.age, kind: 'accent' }] : [];
  const ageTicks = (lo: number, hi: number) => niceTicks(lo, hi, 5);
  const ages = Array.from(
    { length: (state.projection.endAge ?? 100) - (state.projection.currentAge ?? 30) + 1 },
    (_, i) => (state.projection.currentAge ?? 30) + i,
  );

  const chartCard = (
    title: string,
    valid: boolean,
    data: { yMin: number; yMax: number } | null,
    series: ChartSeries[],
    markers: ChartMarker[],
  ) => (
    <GlassCard>
      <SectionHeader variant="card" title={title} right={`Age ${selectedAge}`} />
      {!valid ? (
        <Text style={[theme.typography.cardLabel, { color: theme.colors.negative.text }]}>
          Data reconciliation failed. Please refresh or contact support.
        </Text>
      ) : data ? (
        <GlassLineChart
          series={series}
          height={theme.size.chartHeight.deepDive}
          padding="deepDive"
          yDomain={[data.yMin, data.yMax]}
          xTicks={ageTicks(currentAge, state.projection.endAge ?? 100)}
          formatY={formatCurrencyCompact}
          markers={markers}
          selectedX={selectedAge}
          onSelectX={handleScrubAge}
          accessibilityLabel={title}
        />
      ) : (
        <Text style={[theme.typography.body, { color: theme.colors.text.disabled }]}>No projection data available</Text>
      )}
    </GlassCard>
  );

  const insightsBlock = (insights: BalanceInsight[]) =>
    insights.length > 0 ? (
      <>
        <Divider />
        <View style={[styles.insights, { gap: theme.spacing.xs, paddingTop: theme.spacing.sm }]}>
          {insights.map((insight, idx) => (
            <Pressable key={insight.id} onPress={() => handleInsightPress(insight)} accessibilityRole="button">
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: activeHighlight?.insightId === insight.id ? theme.colors.accent.strong : theme.colors.text.secondary },
                ]}
              >
                {insight.sentence}
                {idx < insights.length - 1 && ' · '}
              </Text>
            </Pressable>
          ))}
        </View>
      </>
    ) : null;

  const withPercent = (value: number, percent: string) =>
    percent && percent !== '—' ? `${formatCurrencyCompact(value)} (${percent})` : formatCurrencyCompact(value);

  return (
    <GlassScreen header={<ScreenHeader title="Balance Deep Dive" />}>
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        <ControlBar
          col1={{ type: 'itemButton', title: itemName, subtitle: itemMetadata ?? undefined, onPress: () => setItemPickerOpen(true) }}
          col2={{ type: 'pill', title: `Age ${selectedAge}`, onPress: () => setAgeSelectorOpen(true), emphasis: true }}
          col3Items={[
            ...(isSavingsAsset
              ? [{ type: 'icon' as const, icon: 'information-circle-outline' as const, onPress: handleToggleSavingsEducation, accessibilityLabel: 'Savings information', active: savingsEducationOpen }]
              : []),
            ...(isMortgageLiability
              ? [{ type: 'icon' as const, icon: 'information-circle-outline' as const, onPress: handleToggleMortgageEducation, accessibilityLabel: 'Mortgage information', active: mortgageEducationOpen }]
              : []),
          ]}
        />

        {isSavingsAsset && chartCard('Savings Balance Over Time', reconciliationValid, chartData, savingsSeries, [])}
        {isMortgageLiability &&
          chartCard('Mortgage Balance and Payments Over Time', liabilityReconciliationValid, mortgageChartData, mortgageSeries, payoffMarkers)}

        {isSavingsAsset && savingsBreakdown && savingsBreakdown.rows.length >= 3 && (
          <GlassCard>
            <View style={{ gap: theme.spacing.sm }}>
              <StatTile
                label="Total balance"
                value={<Text style={[theme.typography.valueMedium, { color: theme.colors.text.primary }]}>{formatCurrencyCompact(savingsBreakdown.headline)}</Text>}
              />
              <Legend
                items={[
                  { label: 'Contributions', value: withPercent(savingsBreakdown.rows[1].value, savingsBreakdown.rows[1].percent), tone: 'seg0' },
                  { label: 'Growth', value: withPercent(savingsBreakdown.rows[2].value, savingsBreakdown.rows[2].percent), tone: 'seg1' },
                ]}
              />
              {insightsBlock(savingsInsights)}
            </View>
          </GlassCard>
        )}

        {isMortgageLiability && mortgageBreakdown && mortgageBreakdown.rows.length >= 3 && (
          <GlassCard>
            <View style={{ gap: theme.spacing.sm }}>
              <StatTile
                label="Remaining balance"
                value={<Text style={[theme.typography.valueMedium, { color: theme.colors.text.primary }]}>{formatCurrencyCompact(mortgageBreakdown.headline)}</Text>}
              />
              <Legend
                items={[
                  { label: 'Principal paid', value: formatCurrencyCompact(mortgageBreakdown.rows[1].value), tone: 'seg0' },
                  { label: 'Interest paid', value: formatCurrencyCompact(mortgageBreakdown.rows[2].value), tone: 'seg1' },
                ]}
              />
              {insightsBlock(mortgageInsights)}
            </View>
          </GlassCard>
        )}
      </View>

      <GlassSheet visible={itemPickerOpen} onClose={() => setItemPickerOpen(false)} title="Select Item">
        <ScrollView>
          {allItems.map((item, index) => (
            <ListRow
              key={item.id}
              title={item.name}
              value={item.type === 'asset' ? 'Asset' : 'Liability'}
              divider={index < allItems.length - 1}
              onPress={() => handleSelectItem(item.id)}
            />
          ))}
        </ScrollView>
      </GlassSheet>

      <GlassSheet visible={ageSelectorOpen} onClose={() => setAgeSelectorOpen(false)} title="Select age">
        <ScrollView keyboardShouldPersistTaps="handled">
          {ages.map((age, i) => (
            <ListRow
              key={age}
              title={`Age ${age}`}
              value={selectedAge === age ? <Icon name="checkmark" size="base" color={theme.colors.accent.strong} /> : undefined}
              divider={i < ages.length - 1}
              onPress={() => {
                setSelectedAge(age);
                setAgeSelectorOpen(false);
                setActiveHighlight(null);
              }}
            />
          ))}
        </ScrollView>
      </GlassSheet>

      {/* Educational overlays explain concepts (static, optional, read-only); insights explain data. */}
      <GlassSheet visible={savingsEducationOpen} onClose={() => setSavingsEducationOpen(false)}>
        <SavingsEducationOverlay onClose={() => setSavingsEducationOpen(false)} />
      </GlassSheet>
      <GlassSheet visible={mortgageEducationOpen} onClose={() => setMortgageEducationOpen(false)}>
        <MortgageEducationOverlay onClose={() => setMortgageEducationOpen(false)} />
      </GlassSheet>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  insights: { flexDirection: 'row', flexWrap: 'wrap' },
});
