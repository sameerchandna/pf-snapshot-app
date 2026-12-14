import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import SectionHeader from '../components/SectionHeader';
import ListRow from '../components/ListRow';
import { useSnapshot } from '../context/SnapshotContext';
import { formatCurrencyFull } from '../ui/formatters';
import { useTheme } from '../ui/theme/useTheme';
import type { AssetItem, LiabilityItem } from '../types';

const ROUTE_ASSETS_DETAIL: string = 'AccountsAssetsDetail';
const ROUTE_LIABILITIES_DETAIL: string = 'LiabilitiesDetail';

// Format liquidity status text
function formatLiquidityStatus(asset: AssetItem): string {
  const avail = asset.availability ?? { type: 'immediate' };
  
  if (avail.type === 'immediate') {
    return 'Liquid now';
  }
  
  if (avail.type === 'locked') {
    const unlockAge = typeof avail.unlockAge === 'number' && Number.isFinite(avail.unlockAge) 
      ? avail.unlockAge 
      : null;
    if (unlockAge !== null) {
      return `Liquid from age ${unlockAge}`;
    }
    return 'Not automatically liquid';
  }
  
  if (avail.type === 'illiquid') {
    return 'Not automatically liquid';
  }
  
  return 'Liquid now';
}

// Format growth rate text
function formatGrowthRate(asset: AssetItem): string {
  if (typeof asset.annualGrowthRatePct === 'number' && Number.isFinite(asset.annualGrowthRatePct)) {
    return `Growth: ${asset.annualGrowthRatePct}%`;
  }
  return 'No growth rate';
}

// Format contribution text
function formatContribution(amountMonthly: number | undefined): string {
  if (typeof amountMonthly === 'number' && Number.isFinite(amountMonthly) && amountMonthly > 0) {
    return `Contribution: ${formatCurrencyFull(amountMonthly)} / month`;
  }
  return 'No contribution';
}

// Build metadata line for an asset
function buildAssetMetadata(asset: AssetItem, contributionAmount: number | undefined): string {
  const growthText = formatGrowthRate(asset);
  const liquidityText = formatLiquidityStatus(asset);
  const contributionText = formatContribution(contributionAmount);
  
  return `${growthText}   ·   ${liquidityText}   ·   ${contributionText}`;
}

// Format interest rate text for liability
function formatInterestRate(liability: LiabilityItem): string {
  if (typeof liability.annualInterestRatePct === 'number' && Number.isFinite(liability.annualInterestRatePct)) {
    return `Rate: ${liability.annualInterestRatePct}%`;
  }
  return 'No rate';
}

// Format term text for loan/mortgage
function formatTerm(liability: LiabilityItem): string {
  if (liability.kind === 'loan' && typeof liability.remainingTermYears === 'number' && Number.isFinite(liability.remainingTermYears)) {
    return `Term: ${liability.remainingTermYears}yr`;
  }
  return '';
}

// Build metadata line for a liability
function buildLiabilityMetadata(liability: LiabilityItem): string {
  const parts: string[] = [];
  
  // Balance is already shown as subtext, so we show rate and term in metadata
  const rateText = formatInterestRate(liability);
  parts.push(rateText);
  
  // For loans/mortgages, add term
  if (liability.kind === 'loan') {
    const termText = formatTerm(liability);
    if (termText) {
      parts.push(termText);
    }
  }
  
  return parts.join('   ·   ');
}

export default function AccountsScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { state } = useSnapshot();

  const assetRows = useMemo(() => state.assets, [state.assets]);
  const liabilityRows = useMemo(() => state.liabilities, [state.liabilities]);
  
  // Calculate totals
  const assetsTotal = useMemo(() => {
    return assetRows.reduce((sum, asset) => sum + asset.balance, 0);
  }, [assetRows]);
  
  const liabilitiesTotal = useMemo(() => {
    return liabilityRows.reduce((sum, liability) => sum + liability.balance, 0);
  }, [liabilityRows]);
  
  // Create a map of assetId -> contribution amount for quick lookup
  const contributionMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const contrib of state.assetContributions) {
      map.set(contrib.assetId, contrib.amountMonthly);
    }
    return map;
  }, [state.assetContributions]);

  const navigateToAssets = () => {
    navigation.navigate(ROUTE_ASSETS_DETAIL);
  };

  const navigateToLiabilities = () => {
    navigation.navigate(ROUTE_LIABILITIES_DETAIL);
  };

  return (
    <GlassScreen header={<ScreenHeader title="Accounts" />}>
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        <GlassCard>
          <SectionHeader variant="card" title="Assets" right={formatCurrencyFull(assetsTotal)} />
          {assetRows.length === 0 ? (
            <ListRow title="No assets added yet" value="Add asset" chevron divider={false} onPress={navigateToAssets} />
          ) : (
            assetRows.map((item, i) => (
              <ListRow
                key={item.id}
                title={item.name}
                subtitle={buildAssetMetadata(item, contributionMap.get(item.id))}
                value={formatCurrencyFull(item.balance)}
                chevron
                divider={i < assetRows.length - 1}
                onPress={navigateToAssets}
              />
            ))
          )}
        </GlassCard>

        <GlassCard>
          <SectionHeader variant="card" title="Liabilities" right={formatCurrencyFull(liabilitiesTotal)} />
          {liabilityRows.length === 0 ? (
            <ListRow title="No liabilities added yet" value="Add liability" chevron divider={false} onPress={navigateToLiabilities} />
          ) : (
            liabilityRows.map((item, i) => (
              <ListRow
                key={item.id}
                title={item.name}
                subtitle={buildLiabilityMetadata(item)}
                value={formatCurrencyFull(item.balance)}
                chevron
                divider={i < liabilityRows.length - 1}
                onPress={navigateToLiabilities}
              />
            ))
          )}
        </GlassCard>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
});
