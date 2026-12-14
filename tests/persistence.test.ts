import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILES_CORRUPT_BACKUP_KEY,
  PROFILES_STORAGE_KEY,
  isSafeToSave,
  loadProfilesStateResultFrom,
  type KeyValueStorage,
} from '../persistence/profileLoad';
import {
  createEmptyProfilesState,
  parseImportedProfilesState,
} from '../persistence/profileValidation';

// Silence expected console.error noise from the code under test.
console.error = () => {};

function memoryStorage(initial: Record<string, string> = {}, opts: { failGet?: boolean; failSet?: boolean } = {}) {
  const data = new Map(Object.entries(initial));
  const storage: KeyValueStorage = {
    async getItem(key) {
      if (opts.failGet) throw new Error('read failed');
      return data.has(key) ? (data.get(key) as string) : null;
    },
    async setItem(key, value) {
      if (opts.failSet) throw new Error('write failed');
      data.set(key, value);
    },
  };
  return { storage, data };
}

const validBackupText = () => JSON.stringify(createEmptyProfilesState());

test('missing key is classified empty and safe to save', async () => {
  const { storage, data } = memoryStorage();
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'empty');
  assert.ok(isSafeToSave(result.status));
  assert.equal(data.size, 0);
});

test('valid stored data is classified ok', async () => {
  const { storage } = memoryStorage({ [PROFILES_STORAGE_KEY]: validBackupText() });
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'ok');
  assert.ok(isSafeToSave(result.status));
  assert.equal(result.state.activeProfileId, 'default-profile');
});

test('corrupt JSON is classified corrupt, raw preserved in backup, main key untouched', async () => {
  const raw = '{"activeProfileId":"x","profiles":{';
  const { storage, data } = memoryStorage({ [PROFILES_STORAGE_KEY]: raw });
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'corrupt');
  assert.equal(isSafeToSave(result.status), false);
  assert.equal(result.raw, raw);
  assert.equal(result.backupSaved, true);
  assert.equal(data.get(PROFILES_CORRUPT_BACKUP_KEY), raw);
  assert.equal(data.get(PROFILES_STORAGE_KEY), raw);
});

test('valid JSON that is not a ProfilesState is corrupt', async () => {
  for (const raw of ['{}', '[]', 'null', '{"activeProfileId":"a"}', '{"activeProfileId":"a","profiles":{"b":{}}}']) {
    const { storage, data } = memoryStorage({ [PROFILES_STORAGE_KEY]: raw });
    const result = await loadProfilesStateResultFrom(storage);
    assert.equal(result.status, 'corrupt', raw);
    assert.equal(data.get(PROFILES_CORRUPT_BACKUP_KEY), raw, raw);
  }
});

test('corrupt with failing backup write reports backupSaved=false', async () => {
  const { storage } = memoryStorage({ [PROFILES_STORAGE_KEY]: 'nope' }, { failSet: true });
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'corrupt');
  assert.equal(result.backupSaved, false);
});

test('storage read error is classified error, unsafe to save, nothing written', async () => {
  const { storage, data } = memoryStorage({ [PROFILES_STORAGE_KEY]: validBackupText() }, { failGet: true });
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'error');
  assert.equal(isSafeToSave(result.status), false);
  assert.equal(data.has(PROFILES_CORRUPT_BACKUP_KEY), false);
});

test('unreadable non-active profile: ok, but raw is backed up', async () => {
  const state = JSON.parse(validBackupText());
  state.profiles['broken'] = { nonsense: true };
  const raw = JSON.stringify(state);
  const { storage, data } = memoryStorage({ [PROFILES_STORAGE_KEY]: raw });
  const result = await loadProfilesStateResultFrom(storage);
  assert.equal(result.status, 'ok');
  assert.equal(Object.keys(result.state.profiles).includes('broken'), false);
  assert.equal(data.get(PROFILES_CORRUPT_BACKUP_KEY), raw);
});

test('import rejects non-backups', () => {
  for (const text of ['{}', '[]', 'null', 'not json', '', '{"activeProfileId":"a"}', '{"activeProfileId":"a","profiles":{}}', '{"profiles":{}}', '42', '"str"']) {
    assert.throws(() => parseImportedProfilesState(text), Error, `should reject: ${text}`);
  }
});

test('import rejects a backup whose active profile is invalid', () => {
  const state = JSON.parse(validBackupText());
  state.profiles['default-profile'] = { meta: {} };
  assert.throws(() => parseImportedProfilesState(JSON.stringify(state)));
});

test('import rejects a backup containing an unreadable profile (no silent drop)', () => {
  const state = JSON.parse(validBackupText());
  state.profiles['other'] = 'garbage';
  assert.throws(() => parseImportedProfilesState(JSON.stringify(state)));
});

test('import error for bad input is descriptive', () => {
  assert.throws(() => parseImportedProfilesState('not json'), /valid JSON/);
  assert.throws(() => parseImportedProfilesState('{}'), /PF Snapshot backup/);
});

test('a valid exported backup parses', () => {
  const original = createEmptyProfilesState();
  const parsed = parseImportedProfilesState(JSON.stringify(original));
  assert.equal(parsed.activeProfileId, original.activeProfileId);
  assert.deepEqual(Object.keys(parsed.profiles), Object.keys(original.profiles));
  assert.equal(parsed.profiles['default-profile'].meta.name, 'My Profile');
});
