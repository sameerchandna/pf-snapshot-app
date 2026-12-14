// Pure validation / parsing for ProfilesState.
// IMPORTANT: no react-native / AsyncStorage imports here, so this module (and the tests
// under tests/) can run directly under Node.

import type { ProfilesState, ProfileState, ProfileId, GoalConfig } from '../types';
import { emptySnapshotState, coerceSnapshotState } from '../domain/domainValidation';
import { createBaselineScenario, BASELINE_SCENARIO_ID } from '../domain/scenario/types';
import type { Scenario } from '../domain/scenario/types';

/**
 * Creates an empty ProfilesState with a default profile.
 * Exported for demo mode initialization.
 */
export function createEmptyProfilesState(): ProfilesState {
  const now = Date.now();
  const defaultProfileId: ProfileId = 'default-profile';

  const defaultProfile: ProfileState = {
    snapshotState: emptySnapshotState(),
    scenarioState: {
      scenarios: [createBaselineScenario()],
      activeScenarioId: BASELINE_SCENARIO_ID,
    },
    goalState: { goals: [] },
    meta: {
      name: 'My Profile',
      createdAt: now,
      lastOpenedAt: now,
    },
  };

  return {
    activeProfileId: defaultProfileId,
    profiles: {
      [defaultProfileId]: defaultProfile,
    },
  };
}

export type StrictValidationResult =
  | { ok: true; state: ProfilesState; droppedProfileIds: string[] }
  | { ok: false; reason: string };

/**
 * Strict validation: never substitutes an empty state.
 * Requires an object with a string activeProfileId and a profiles object containing a valid
 * active profile. Other profiles that fail validation are dropped and reported in
 * droppedProfileIds (callers decide whether that is acceptable).
 */
export function validateProfilesStateStrict(raw: unknown): StrictValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, reason: 'not an object' };
  }
  if (typeof raw.activeProfileId !== 'string' || raw.activeProfileId.length === 0) {
    return { ok: false, reason: 'missing activeProfileId' };
  }
  if (!isRecord(raw.profiles)) {
    return { ok: false, reason: 'missing profiles' };
  }

  const activeProfileId = raw.activeProfileId;
  const validatedProfiles: Record<ProfileId, ProfileState> = {};
  const droppedProfileIds: string[] = [];

  for (const [id, profile] of Object.entries(raw.profiles)) {
    let validated: ProfileState | null = null;
    try {
      validated = validateProfileState(profile);
    } catch {
      validated = null;
    }
    if (validated) {
      validatedProfiles[id] = validated;
    } else {
      droppedProfileIds.push(id);
    }
  }

  if (!validatedProfiles[activeProfileId]) {
    return { ok: false, reason: 'active profile is missing or invalid' };
  }

  return {
    ok: true,
    state: { activeProfileId, profiles: validatedProfiles },
    droppedProfileIds,
  };
}

/**
 * Validates and coerces unknown data into ProfilesState.
 * LENIENT: falls back to an empty state on validation failure.
 * Do NOT use this on the load or import paths (use validateProfilesStateStrict /
 * parseImportedProfilesState); an empty fallback must never be saved over real data.
 */
export function validateProfilesState(raw: unknown): ProfilesState {
  const result = validateProfilesStateStrict(raw);
  if (!result.ok) {
    console.error(`Invalid profiles state: ${result.reason}`);
    return createEmptyProfilesState();
  }
  if (result.droppedProfileIds.length > 0) {
    console.error('Dropped invalid profiles:', result.droppedProfileIds);
  }
  return result.state;
}

/**
 * Strictly parses the text of an imported backup file.
 * THROWS a descriptive Error if the text is not valid JSON or is not a PF Snapshot backup
 * (including when any profile in it is invalid, so nothing is silently discarded).
 * Never returns an empty fallback state.
 */
export function parseImportedProfilesState(text: string): ProfilesState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This file isn't valid JSON, so it can't be a PF Snapshot backup.");
  }

  const result = validateProfilesStateStrict(parsed);
  if (!result.ok) {
    throw new Error(`This file isn't a PF Snapshot backup (${result.reason}).`);
  }
  if (result.droppedProfileIds.length > 0) {
    throw new Error(
      `This backup contains profiles that can't be read (${result.droppedProfileIds.join(', ')}).`
    );
  }
  return result.state;
}

/**
 * Validates a single ProfileState.
 * Returns null if validation fails.
 */
export function validateProfileState(raw: unknown): ProfileState | null {
  if (!isRecord(raw)) return null;

  // Validate snapshotState (minimal check - full validation happens in domainValidation)
  if (!isRecord(raw.snapshotState)) return null;

  // Validate scenarioState
  if (!isRecord(raw.scenarioState)) return null;
  const scenarios = Array.isArray(raw.scenarioState.scenarios)
    ? raw.scenarioState.scenarios.filter((s): s is Scenario => isRecord(s) && typeof s.id === 'string')
    : [createBaselineScenario()];

  // Ensure baseline exists
  const hasBaseline = scenarios.some(s => s.id === BASELINE_SCENARIO_ID);
  if (!hasBaseline) {
    scenarios.unshift(createBaselineScenario());
  }

  const activeScenarioId = typeof raw.scenarioState.activeScenarioId === 'string'
    ? raw.scenarioState.activeScenarioId
    : BASELINE_SCENARIO_ID;

  // Validate meta
  if (!isRecord(raw.meta)) return null;
  const meta = {
    name: typeof raw.meta.name === 'string' ? raw.meta.name : 'My Profile',
    createdAt: typeof raw.meta.createdAt === 'number' ? raw.meta.createdAt : Date.now(),
    lastOpenedAt: typeof raw.meta.lastOpenedAt === 'number' ? raw.meta.lastOpenedAt : Date.now(),
  };

  const migratedSnapshotState = coerceSnapshotState(raw.snapshotState);

  // Validate goalState — default to empty if missing or invalid (backward compat)
  const rawGoalState = isRecord(raw.goalState) ? raw.goalState : null;
  const goals: GoalConfig[] = Array.isArray(rawGoalState?.goals)
    ? (rawGoalState.goals as unknown[]).filter(isValidGoalConfig)
    : [];

  return {
    snapshotState: migratedSnapshotState,
    scenarioState: {
      scenarios,
      activeScenarioId,
    },
    goalState: { goals },
    meta,
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isValidGoalConfig(v: unknown): v is GoalConfig {
  if (!isRecord(v)) return false;
  if (v.type === 'fi') return typeof v.target === 'number';
  if (v.type === 'netWorthMilestone') return typeof v.target === 'number';
  if (v.type === 'retirementIncome') return typeof v.target === 'number';
  return false;
}
