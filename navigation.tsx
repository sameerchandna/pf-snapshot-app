import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import GlassTabBar from './components/glass/GlassTabBar';
import { useTheme } from './ui/theme/useTheme';
import SnapshotScreen from './screens/SnapshotScreen';
import GrossIncomeDetailScreen from './screens/GrossIncomeDetailScreen';
import PensionDetailScreen from './screens/PensionDetailScreen';
import NetIncomeDetailScreen from './screens/NetIncomeDetailScreen';
import ExpensesDetailScreen from './screens/ExpensesDetailScreen';
import AvailableCashDetailScreen from './screens/AvailableCashDetailScreen';
import LiabilityReductionsDetailScreen from './screens/LiabilityReductionsDetailScreen';
import ContributionsDetailScreen from './screens/ContributionsDetailScreen';
import MonthlySurplusDetailScreen from './screens/MonthlySurplusDetailScreen';
import AssetsDetailScreen from './screens/AssetsDetailScreen';
import LiabilitiesDetailScreen from './screens/LiabilitiesDetailScreen';
import LoanDetailScreen from './screens/LoanDetailScreen';
import DeductionsDetailScreen from './screens/DeductionsDetailScreen';
import NetWorthDetailScreen from './screens/NetWorthDetailScreen';
import AccountsScreen from './screens/AccountsScreen';
import WhatIfPickerScreen from './screens/WhatIfPickerScreen';
import ScenarioExplorerScreen from './screens/ScenarioExplorerScreen';
import QuestionAnswerScreen from './screens/QuestionAnswerScreen';
import ProjectionResultsScreen from './screens/ProjectionResultsScreen';
import ProjectionSettingsScreen from './screens/ProjectionSettingsScreen';
import ScenarioManagementScreen from './screens/ScenarioManagementScreen';
import ScenarioEditorScreen from './screens/ScenarioEditorScreen';
import SettingsScreen from './screens/SettingsScreen';
import ProfilesManagementScreen from './screens/ProfilesManagementScreen';
import A3ValidationScreen from './screens/A3ValidationScreen';
import ProjectionRefactorValidationScreen from './screens/ProjectionRefactorValidationScreen';
import SnapshotDataSummaryScreen from './screens/SnapshotDataSummaryScreen';
import BalanceDeepDiveScreen from './screens/BalanceDeepDiveScreen';
import GoalEditorScreen from './screens/GoalEditorScreen';
import ProblemOptionsScreen from './screens/ProblemOptionsScreen';

const Stack = createNativeStackNavigator();
const WhatIfStack = createNativeStackNavigator();
const ProjectionStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Native headers are disabled app-wide: every screen renders its own ScreenHeader
// (large on tab roots, nav on pushed screens) and paints its own GlassBackdrop.
const HEADER_SHOWN: boolean = false;

/** Shared stack options. The solid content colour avoids flashes during push animations. */
function useStackOptions() {
  const { theme } = useTheme();
  return { headerShown: HEADER_SHOWN, contentStyle: { backgroundColor: theme.colors.bg.base } };
}

// Use unique internal route names for tabs to avoid nested name collisions like "Snapshot > Snapshot".
const TAB_ROUTE_SNAPSHOT: string = 'SnapshotTab';
const TAB_ROUTE_WHATIF: string = 'WhatIfTab';
const TAB_ROUTE_PROJECTION: string = 'ProjectionTab';
const TAB_ROUTE_SETTINGS: string = 'SettingsTab';

const TAB_LABEL_SNAPSHOT: string = 'Today';
const TAB_LABEL_WHATIF: string = 'Explore';
const TAB_LABEL_PROJECTION: string = 'Forecast';
const TAB_LABEL_SETTINGS: string = 'Settings';

const TAB_INITIAL_ROUTE_NAME: string = TAB_ROUTE_SNAPSHOT;

function SnapshotStackNavigator() {
  return (
    <Stack.Navigator screenOptions={useStackOptions()}>
        <Stack.Screen name="Snapshot" component={SnapshotScreen} />
        <Stack.Screen name="GrossIncomeDetail" component={GrossIncomeDetailScreen} />
        <Stack.Screen name="PensionDetail" component={PensionDetailScreen} />
        <Stack.Screen name="NetIncomeDetail" component={NetIncomeDetailScreen} />
        <Stack.Screen name="DeductionsDetail" component={DeductionsDetailScreen} />
        <Stack.Screen name="ExpensesDetail" component={ExpensesDetailScreen} />
        <Stack.Screen name="AvailableCashDetail" component={AvailableCashDetailScreen} />
        <Stack.Screen name="LiabilityReductionDetail" component={LiabilityReductionsDetailScreen} />
        <Stack.Screen name="AssetContributionDetail" component={ContributionsDetailScreen} />
        <Stack.Screen name="MonthlySurplusDetail" component={MonthlySurplusDetailScreen} />
        <Stack.Screen name="AssetsDetail" component={AssetsDetailScreen} />
        <Stack.Screen name="LiabilitiesDetail" component={LiabilitiesDetailScreen} />
        <Stack.Screen name="LoanDetail" component={LoanDetailScreen} />
        <Stack.Screen name="NetWorthDetail" component={NetWorthDetailScreen} />
        <Stack.Screen name="BalanceDeepDive" component={BalanceDeepDiveScreen} />
        <Stack.Screen name="Report" component={AccountsScreen} />
      </Stack.Navigator>
  );
}

function WhatIfStackNavigator() {
  return (
    <WhatIfStack.Navigator screenOptions={useStackOptions()}>
        <WhatIfStack.Screen name="WhatIfPicker" component={WhatIfPickerScreen} />
        <WhatIfStack.Screen name="ScenarioExplorer" component={ScenarioExplorerScreen} />
        <WhatIfStack.Screen name="QuestionAnswer" component={QuestionAnswerScreen} />
        <WhatIfStack.Screen name="ScenarioManagement" component={ScenarioManagementScreen} />
        <WhatIfStack.Screen name="ScenarioEditor" component={ScenarioEditorScreen} />
      </WhatIfStack.Navigator>
  );
}

function ProjectionStackNavigator() {
  return (
    <ProjectionStack.Navigator screenOptions={useStackOptions()}>
        <ProjectionStack.Screen name="ProjectionResults" component={ProjectionResultsScreen} />
        <ProjectionStack.Screen name="ProblemOptions" component={ProblemOptionsScreen} />
        <ProjectionStack.Screen name="ProjectionSettings" component={ProjectionSettingsScreen} />
        <ProjectionStack.Screen name="ScenarioManagement" component={ScenarioManagementScreen} />
        <ProjectionStack.Screen name="ScenarioEditor" component={ScenarioEditorScreen} />
        <ProjectionStack.Screen name="BalanceDeepDive" component={BalanceDeepDiveScreen} />
        <ProjectionStack.Screen name="GoalEditor" component={GoalEditorScreen} />
      </ProjectionStack.Navigator>
  );
}

function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={useStackOptions()}>
        <SettingsStack.Screen name="Settings" component={SettingsScreen} />
        <SettingsStack.Screen name="ProfilesManagement" component={ProfilesManagementScreen} />
        {__DEV__ && (
          <>
            <SettingsStack.Screen name="A3Validation" component={A3ValidationScreen} />
            <SettingsStack.Screen name="ProjectionRefactorValidation" component={ProjectionRefactorValidationScreen} />
            <SettingsStack.Screen name="SnapshotDataSummary" component={SnapshotDataSummaryScreen} />
          </>
        )}
      </SettingsStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      initialRouteName={TAB_INITIAL_ROUTE_NAME}
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: HEADER_SHOWN }}
    >
      <Tab.Screen
        name={TAB_ROUTE_SNAPSHOT}
        component={SnapshotStackNavigator}
        options={{ title: TAB_LABEL_SNAPSHOT, tabBarLabel: TAB_LABEL_SNAPSHOT, tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name={TAB_ROUTE_PROJECTION}
        component={ProjectionStackNavigator}
        options={{ title: TAB_LABEL_PROJECTION, tabBarLabel: TAB_LABEL_PROJECTION, tabBarIcon: ({ color, size }) => <Ionicons name="trending-up-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name={TAB_ROUTE_WHATIF}
        component={WhatIfStackNavigator}
        options={{ title: TAB_LABEL_WHATIF, tabBarLabel: TAB_LABEL_WHATIF, tabBarIcon: ({ color, size }) => <Ionicons name="options-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name={TAB_ROUTE_SETTINGS}
        component={SettingsStackNavigator}
        options={{ title: TAB_LABEL_SETTINGS, tabBarLabel: TAB_LABEL_SETTINGS, tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}
