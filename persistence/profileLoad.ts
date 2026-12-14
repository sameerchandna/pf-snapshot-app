// Pure load-outcome classification for the profiles store.
// No react-native / AsyncStorage imports: storage is injected so this runs under Node tests.

import type { ProfilesState } from '../types';
import { createEmptyProfilesState, validateProfilesStateStrict } from './profileValidation';

export const PROFILES_STORAGE_KEY = '@profiles_state';
export const PROFILES_CORRUPT_BACKUP_KEY = '@profiles_state_corrupt_backup';

/** Minimal subset of AsyncStorage used by the load path. */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
}

export type LoadStatus = 'ok' | 'empty' | 'corrupt' | 'error';

export interface LoadResult {
  status: LoadStatus;
  /** Valid state for 'ok'; a throwaway empty state otherwise (must NOT be saved unless status is 'empty'). */
  state: ProfilesState;
  /** The raw stored string, when one was read. */
  raw?: string;
  /** For 'corrupt' (and 'ok' with dropped profiles): whether the raw string was copied to the backup key. */
  backupSaved?: boolean;
}

/** Only these outcomes allow autosave to write. */
export function isSafeToSave(status: LoadStatus): boolean {
  return status === 'ok' || status === 'empty';
}

/**
 * Reads and classifies the stored ProfilesState.
 * - 'empty'   : key missing (fresh install)
 * - 'ok'      : parsed and validated
 * - 'corrupt' : key present but unparseable / not a valid ProfilesState. Raw is copied to the backup key.
 * - 'error'   : reading storage threw. Nothing is known about the stored data, so nothing is written.
 */
export async function loadProfilesStateResultFrom(storage: KeyValueStorage): Promise<LoadResult> {
  let raw: string | null;
  try {
    raw = await storage.getItem(PROFILES_STORAGE_KEY);
  } catch (e) {
    console.error('Error reading profiles state:', e);
    return { status: 'error', state: createEmptyProfilesState() };
  }

  if (raw == null) {
    return { status: 'empty', state: createEmptyProfilesState() };
  }

  let parsed: unknown;
  let parseFailed = false;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.error('Error parsing profiles state:', e);
    parseFailed = true;
  }

  const result = parseFailed ? null : validateProfilesStateStrict(parsed);

  if (result && result.ok) {
    if (result.droppedProfileIds.length > 0) {
      // Some non-active profiles were unreadable and will not survive the next save.
      // Keep the original text so they can be recovered.
      console.error('Dropped unreadable profiles on load:', result.droppedProfileIds);
      const backupSaved = await backupRaw(storage, raw);
      return { status: 'ok', state: result.state, raw, backupSaved };
    }
    return { status: 'ok', state: result.state, raw };
  }

  if (result && !result.ok) {
    console.error(`Invalid profiles state: ${result.reason}`);
  }
  const backupSaved = await backupRaw(storage, raw);
  return { status: 'corrupt', state: createEmptyProfilesState(), raw, backupSaved };
}

async function backupRaw(storage: KeyValueStorage, raw: string): Promise<boolean> {
  try {
    await storage.setItem(PROFILES_CORRUPT_BACKUP_KEY, raw);
    return true;
  } catch (e) {
    console.error('Failed to back up unreadable profiles state:', e);
    return false;
  }
}
