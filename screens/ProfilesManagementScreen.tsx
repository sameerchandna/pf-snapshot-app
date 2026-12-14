import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import type { Swipeable } from 'react-native-gesture-handler';
import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import { useTabBarClearance } from '../components/glass/useTabBarClearance';
import SectionHeader from '../components/SectionHeader';
import Icon from '../components/Icon';
import SwipeAction from '../components/SwipeAction';
import ListRow from '../components/ListRow';
import SwipeRowContainer from '../components/rows/SwipeRowContainer';
import ConfirmSheet from '../components/ConfirmSheet';
import NameSheet from '../components/NameSheet';
import { useSnapshot } from '../context/SnapshotContext';
import { useTheme } from '../ui/theme/useTheme';
import type { ProfileId, ProfileState, ProfilesState } from '../types';

export default function ProfilesManagementScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { 
    profilesState,
    switchProfile: switchProfileFromContext, 
    createProfile: createProfileFromContext,
    renameProfile: renameProfileFromContext,
    resetProfile: resetProfileFromContext,
    deleteProfile: deleteProfileFromContext,
  } = useSnapshot();
  const [pendingRenameId, setPendingRenameId] = useState<ProfileId | null>(null);
  const [pendingRenameName, setPendingRenameName] = useState<string>('');
  const [pendingResetId, setPendingResetId] = useState<ProfileId | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<ProfileId | null>(null);
  const [pendingCreate, setPendingCreate] = useState<boolean>(false);
  const [pendingCreateName, setPendingCreateName] = useState<string>('');
  const [openSwipeableId, setOpenSwipeableId] = useState<string | null>(null);
  const swipeableRefs = useRef<Map<string, Swipeable | null>>(new Map());

  // Close all swipeables except one (stable function, no dependencies)
  const closeAllSwipeables = useCallback((exceptId?: string) => {
    swipeableRefs.current.forEach((ref, id) => {
      if (id !== exceptId && ref) {
        ref.close();
      }
    });
  }, []);

  // Get sorted profiles (by lastOpenedAt, descending)
  const sortedProfiles = useMemo(() => {
    if (!profilesState) return [];
    return Object.entries(profilesState.profiles)
      .map(([id, profile]) => ({ id, profile }))
      .sort((a, b) => b.profile.meta.lastOpenedAt - a.profile.meta.lastOpenedAt);
  }, [profilesState]);

  // Handle profile activation (switch)
  // Uses SnapshotContext.switchProfile which updates in-memory state, triggers cold restart, and persists
  const handleActivateProfile = (profileId: ProfileId) => {
    // Call SnapshotContext.switchProfile - this handles:
    // - Updating in-memory ProfilesState.activeProfileId
    // - Updating meta.lastOpenedAt
    // - Triggering cold restart (snapshot rehydrates, projection recomputes, scenarios reset)
    // - Persisting via existing debounced save mechanism
    // UI will update automatically via React re-render when profilesState changes
    switchProfileFromContext(profileId);
    
    // Navigate back to see the updated snapshot/projection
    navigation.goBack();
  };

  // Handle rename request
  const handleRenameRequest = useCallback((profileId: ProfileId) => {
    if (!profilesState) return;
    const profile = profilesState.profiles[profileId];
    if (!profile) return;
    
    closeAllSwipeables();
    setPendingRenameId(profileId);
    setPendingRenameName(profile.meta.name);
  }, [profilesState, closeAllSwipeables]);

  // Cancel rename
  const cancelRename = () => {
    setPendingRenameId(null);
    setPendingRenameName('');
  };

  // Confirm rename
  // Uses SnapshotContext.renameProfile which updates in-memory state and persists
  const confirmRename = () => {
    if (!pendingRenameId) return;

    // Call SnapshotContext.renameProfile - this handles:
    // - Updating in-memory ProfilesState
    // - Persisting via existing debounced save mechanism
    // UI will update automatically via React re-render when profilesState changes
    renameProfileFromContext(pendingRenameId, pendingRenameName.trim());

    setPendingRenameId(null);
    setPendingRenameName('');
  };

  // Handle reset request
  const handleResetRequest = useCallback((profileId: ProfileId) => {
    closeAllSwipeables();
    setPendingResetId(profileId);
  }, [closeAllSwipeables]);

  // Cancel reset
  const cancelReset = () => {
    setPendingResetId(null);
  };

  // Confirm reset
  // Uses SnapshotContext.resetProfile which updates in-memory state and persists
  const confirmReset = () => {
    if (!pendingResetId) return;

    // Call SnapshotContext.resetProfile - this handles:
    // - Updating in-memory ProfilesState
    // - Persisting via existing debounced save mechanism
    // - If resetting active profile, cold restart happens automatically via state change
    // UI will update automatically via React re-render when profilesState changes
    resetProfileFromContext(pendingResetId);

    setPendingResetId(null);
  };

  // Handle delete request
  const handleDeleteRequest = useCallback((profileId: ProfileId) => {
    if (!profilesState) return;
    
    // Guard: cannot delete last profile
    const profileCount = Object.keys(profilesState.profiles).length;
    if (profileCount <= 1) {
      Alert.alert('Cannot Delete', 'You must have at least one profile.');
      return;
    }
    
    closeAllSwipeables();
    setPendingDeleteId(profileId);
  }, [profilesState, closeAllSwipeables]);

  // Cancel delete
  const cancelDelete = () => {
    setPendingDeleteId(null);
  };

  // Confirm delete
  // Uses SnapshotContext.deleteProfile which updates in-memory state, persists, and auto-switches if needed
  const confirmDelete = () => {
    if (!pendingDeleteId) return;

    // Call SnapshotContext.deleteProfile - this handles:
    // - Updating in-memory ProfilesState with deleted profile removed
    // - Persisting via existing debounced save mechanism
    // - Auto-switching to most recently used remaining profile if deleting active profile
    // UI will update automatically via React re-render when profilesState changes
    deleteProfileFromContext(pendingDeleteId);

    setPendingDeleteId(null);
  };

  // Handle create request
  const handleCreateRequest = () => {
    closeAllSwipeables();
    setPendingCreate(true);
    setPendingCreateName('');
  };

  // Cancel create
  const cancelCreate = () => {
    setPendingCreate(false);
    setPendingCreateName('');
  };

  // Confirm create
  // Uses SnapshotContext.createProfile which updates in-memory state and persists
  const confirmCreate = () => {
    if (!pendingCreateName.trim()) return;

    // Call SnapshotContext.createProfile - this handles:
    // - Updating in-memory ProfilesState with new profile
    // - Persisting via existing debounced save mechanism
    // UI will update automatically via React re-render when profilesState changes
    createProfileFromContext(pendingCreateName.trim());

    setPendingCreate(false);
    setPendingCreateName('');
  };

  // Render swipe actions (memoized with correct dependencies to avoid stale closures)
  const renderSwipeActions = useCallback(
    (profileId: ProfileId) => {
      const handleRenamePress = () => handleRenameRequest(profileId);
      const handleResetPress = () => handleResetRequest(profileId);
      const handleDeletePress = () => handleDeleteRequest(profileId);

      return (
        <>
          <SwipeAction
            variant="rename"
            onPress={handleRenamePress}
            accessibilityLabel="Rename"
          />
          <SwipeAction
            variant="reset"
            onPress={handleResetPress}
            accessibilityLabel="Reset"
          />
          <SwipeAction
            variant="delete"
            onPress={handleDeletePress}
            accessibilityLabel="Delete"
          />
        </>
      );
    },
    [handleRenameRequest, handleResetRequest, handleDeleteRequest]
  );

  const clearance = useTabBarClearance();

  if (!profilesState) {
    return (
      <GlassScreen header={<ScreenHeader title="Profiles" />}>
        <Text style={[theme.typography.body, { color: theme.colors.text.muted }]}>Loading...</Text>
      </GlassScreen>
    );
  }

  const activeProfileId = profilesState.activeProfileId;

  return (
    <GlassScreen scroll={false} header={<ScreenHeader title="Profiles" />}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: clearance }}
        scrollEnabled={openSwipeableId === null}
        onScrollBeginDrag={() => {
          closeAllSwipeables();
          setOpenSwipeableId(null);
        }}
      >
        <SectionHeader title="Profiles" />
        <GlassCard padding="none">
          <View style={{ paddingHorizontal: theme.layout.cardPadding }}>
            {sortedProfiles.length === 0 ? <ListRow title="No profiles" /> : null}
            {sortedProfiles.map(({ id, profile }) => {
              const isActive = activeProfileId === id;
              return (
                <SwipeRowContainer
                  key={id}
                  swipeableRef={(ref: Swipeable | null) => {
                    if (ref) swipeableRefs.current.set(id, ref);
                    else swipeableRefs.current.delete(id);
                  }}
                  rightActions={renderSwipeActions(id)}
                  onSwipeableWillOpen={() => {
                    closeAllSwipeables(id);
                    setOpenSwipeableId(id);
                  }}
                  onSwipeableOpen={() => setOpenSwipeableId(id)}
                  onSwipeableClose={() => {
                    if (openSwipeableId === id) setOpenSwipeableId(null);
                  }}
                >
                  <ListRow
                    title={profile.meta.name}
                    onPress={() => handleActivateProfile(id)}
                    leading={
                      <Icon
                        name={isActive ? 'radio-button-on' : 'radio-button-off'}
                        size="large"
                        color={isActive ? theme.colors.accent.strong : theme.colors.text.muted}
                      />
                    }
                  />
                </SwipeRowContainer>
              );
            })}
            <ListRow title="+ Add new profile" divider={false} onPress={handleCreateRequest} />
          </View>
        </GlassCard>
      </ScrollView>

      <NameSheet
        visible={!!pendingRenameId}
        title="Rename profile"
        value={pendingRenameName}
        onChangeText={setPendingRenameName}
        placeholder="Profile name"
        maxLength={50}
        onConfirm={confirmRename}
        onCancel={cancelRename}
      />
      <ConfirmSheet
        visible={!!pendingResetId}
        title="Reset profile?"
        message="This will clear all snapshot data, scenarios, and settings. Profile name will be kept."
        confirmLabel="Reset"
        onConfirm={confirmReset}
        onCancel={cancelReset}
      />
      <ConfirmSheet
        visible={!!pendingDeleteId}
        title="Delete profile?"
        message="All data will be permanently deleted. This cannot be undone."
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
      <NameSheet
        visible={pendingCreate}
        title="New profile"
        value={pendingCreateName}
        onChangeText={setPendingCreateName}
        placeholder="Profile name"
        confirmLabel="Create"
        maxLength={50}
        onConfirm={confirmCreate}
        onCancel={cancelCreate}
      />
    </GlassScreen>
  );
}
