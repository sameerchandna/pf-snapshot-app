import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SegmentedControl from '../components/SegmentedControl';
import ScreenHeader from '../components/ScreenHeader';
import SectionHeader from '../components/SectionHeader';
import ListRow from '../components/ListRow';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import { useThemeContext, type ThemeOverride } from '../ui/theme/ThemeContext';
import { useTheme } from '../ui/theme/useTheme';
import { useSnapshot } from '../context/SnapshotContext';
import { exportData, importData } from '../persistence/exportImport';
import { saveProfilesState } from '../persistence/profileStorage';
import { testProfile } from '../fixtures/testProfile';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { override: themeOverride, setOverride: setThemeOverride } = useThemeContext();
  const { theme } = useTheme();
  const { profilesState, reloadFromStorage } = useSnapshot();

  const handleExport = async () => {
    if (!profilesState) return;
    try {
      await exportData(profilesState);
    } catch (e) {
      Alert.alert('Export failed', String(e));
    }
  };

  const handleImport = () => {
    Alert.alert(
      'Import Profile Data',
      'This will replace all current data with the contents of the backup file. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          style: 'destructive',
          onPress: async () => {
            try {
              const imported = await importData();
              if (!imported) return;
              await saveProfilesState(imported);
              await reloadFromStorage();
            } catch (e) {
              Alert.alert('Import failed', String(e));
            }
          },
        },
      ]
    );
  };
  
  const handleLoadTestProfile = () => {
    Alert.alert(
      'Load Test Profile',
      'This will replace all current data with the test profile. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          style: 'destructive',
          onPress: async () => {
            try {
              await saveProfilesState(testProfile);
              await reloadFromStorage();
            } catch (e) {
              Alert.alert('Load failed', String(e));
            }
          },
        },
      ]
    );
  };

  const THEME_OPTIONS: ThemeOverride[] = ['system', 'light', 'dark'];
  const themeSelectedIndex = THEME_OPTIONS.indexOf(themeOverride);

  return (
    <GlassScreen header={<ScreenHeader variant="large" title="Settings" />}>
      <View style={[styles.stack, { gap: theme.layout.sectionGap }]}>
        <View>
          <SectionHeader title="Appearance" />
          <GlassCard>
            <View style={{ gap: theme.spacing.sm }}>
              <Text style={[theme.typography.body, { color: theme.colors.text.secondary }]}>
                System follows your device setting.
              </Text>
              <SegmentedControl
                values={['System', 'Light', 'Dark']}
                selectedIndex={themeSelectedIndex}
                onChange={(i) => setThemeOverride(THEME_OPTIONS[i])}
              />
            </View>
          </GlassCard>
        </View>

        <View>
          <SectionHeader title="Profiles" />
          <GlassCard>
            <ListRow
              title="Manage profiles"
              subtitle="Switch, rename or add a profile"
              chevron
              divider={false}
              onPress={() => navigation.navigate('ProfilesManagement')}
            />
          </GlassCard>
        </View>

        <View>
          <SectionHeader title="Data" />
          <GlassCard>
            <ListRow
              title="Export profile data"
              subtitle="Save a backup file you can import on another device"
              onPress={handleExport}
              divider
            />
            <ListRow
              title="Import profile data"
              subtitle="Restore from a backup file (replaces current data)"
              onPress={handleImport}
              divider={__DEV__}
            />
            {__DEV__ && (
              <ListRow
                title="Load test profile"
                subtitle="Replace all data with the shared fixture (for testing)"
                onPress={handleLoadTestProfile}
                divider={false}
              />
            )}
          </GlassCard>
        </View>

        {__DEV__ && (
          <View>
            <SectionHeader title="Advanced" />
            <GlassCard>
              <ListRow
                title="A3 validation"
                subtitle="Inspect attribution totals and reconciliation"
                chevron
                onPress={() => navigation.navigate('A3Validation')}
              />
              <ListRow
                title="Refactor validation"
                subtitle="Validate projection engine refactor"
                chevron
                onPress={() => navigation.navigate('ProjectionRefactorValidation')}
              />
              <ListRow
                title="Snapshot data summary"
                subtitle="View raw financial inputs (read-only)"
                chevron
                divider={false}
                onPress={() => navigation.navigate('SnapshotDataSummary')}
              />
            </GlassCard>
          </View>
        )}
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
});
