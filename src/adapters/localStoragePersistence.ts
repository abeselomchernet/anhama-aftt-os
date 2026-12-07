import { createInitialAfttSeedState } from '../data/anhamaSyntheticSeed';
import type { AfttWorkspaceState } from '../types';
import { validateAfttWorkspaceState } from './stateValidation';
import {
  EPHEMERAL_STORAGE_DISCLOSURE,
  type AfttPersistencePort,
  type AfttPersistenceStatus,
  type LoadedAfttPersistenceResult,
  type PersistenceFailureReason,
  type StorageLike,
} from './types';

export const AFTT_STORAGE_KEY = 'aftt_os_track1_synthetic_state_v1';
const STORAGE_PROBE_KEY = '__aftt_os_storage_probe__';
export { validateAfttWorkspaceState };

export interface BrowserStorageDetection {
  readonly available: boolean;
  readonly storage: StorageLike | null;
  readonly reason: PersistenceFailureReason;
  readonly diagnosticDetail?: string;
}

function buildStatus(
  mode: AfttPersistenceStatus['mode'],
  reason: PersistenceFailureReason,
  diagnosticDetail?: string
): AfttPersistenceStatus {
  const isPersistent = mode === 'LOCAL_STORAGE_PERSISTENT';
  return {
    mode,
    isPersistent,
    reason,
    disclosureText: isPersistent ? null : EPHEMERAL_STORAGE_DISCLOSURE,
    diagnosticDetail,
  };
}

/**
 * Explicitly probes whether browser localStorage is accessible and writable.
 * Returns structured diagnostics instead of silently swallowing availability failures.
 */
export function detectBrowserLocalStorage(): BrowserStorageDetection {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return {
        available: false,
        storage: null,
        reason: 'STORAGE_UNAVAILABLE',
        diagnosticDetail: 'globalThis.localStorage is undefined in this environment.',
      };
    }
    const candidate = globalThis.localStorage;
    if (!candidate) {
      return {
        available: false,
        storage: null,
        reason: 'STORAGE_UNAVAILABLE',
        diagnosticDetail: 'localStorage object is null or disabled.',
      };
    }
    candidate.setItem(STORAGE_PROBE_KEY, '1');
    const echoed = candidate.getItem(STORAGE_PROBE_KEY);
    candidate.removeItem(STORAGE_PROBE_KEY);
    if (echoed !== '1') {
      return {
        available: false,
        storage: null,
        reason: 'STORAGE_UNAVAILABLE',
        diagnosticDetail: 'localStorage probe did not persist expected value.',
      };
    }
    return {
      available: true,
      storage: candidate,
      reason: 'NONE',
    };
  } catch (err) {
    return {
      available: false,
      storage: null,
      reason: 'STORAGE_UNAVAILABLE',
      diagnosticDetail: err instanceof Error ? err.message : 'localStorage access threw an exception.',
    };
  }
}

function cloneState(state: AfttWorkspaceState): AfttWorkspaceState {
  return JSON.parse(JSON.stringify(state)) as AfttWorkspaceState;
}

export function createLocalStoragePersistence(
  storageOverride?: StorageLike | null,
  storageKey = AFTT_STORAGE_KEY
): AfttPersistencePort {
  const memoryFallback = new Map<string, string>();

  let backingStorage: StorageLike | null;
  let currentStatus: AfttPersistenceStatus;

  if (storageOverride === null) {
    backingStorage = null;
    currentStatus = buildStatus(
      'EPHEMERAL_MEMORY_FALLBACK',
      'STORAGE_UNAVAILABLE',
      'No durable StorageLike provided; using explicit ephemeral memory fallback.'
    );
  } else if (storageOverride !== undefined) {
    backingStorage = storageOverride;
    currentStatus = buildStatus('LOCAL_STORAGE_PERSISTENT', 'NONE');
  } else {
    const detected = detectBrowserLocalStorage();
    backingStorage = detected.available ? detected.storage : null;
    currentStatus = detected.available
      ? buildStatus('LOCAL_STORAGE_PERSISTENT', 'NONE')
      : buildStatus('EPHEMERAL_MEMORY_FALLBACK', detected.reason, detected.diagnosticDetail);
  }

  const switchToFallback = (reason: PersistenceFailureReason, diagnosticDetail: string, serialized?: string) => {
    currentStatus = buildStatus('EPHEMERAL_MEMORY_FALLBACK', reason, diagnosticDetail);
    if (serialized !== undefined) {
      memoryFallback.set(storageKey, serialized);
    }
  };

  return {
    storageKey,
    getStatus(): AfttPersistenceStatus {
      return currentStatus;
    },

    loadState(): LoadedAfttPersistenceResult {
      if (!currentStatus.isPersistent || !backingStorage) {
        const memRaw = memoryFallback.get(storageKey);
        if (memRaw) {
          try {
            const parsed = JSON.parse(memRaw) as unknown;
            if (!validateAfttWorkspaceState(parsed)) {
              return {
                state: parsed as AfttWorkspaceState,
                source: 'storage',
                recoveredFromInvalidState: false,
                status: currentStatus,
                warning: EPHEMERAL_STORAGE_DISCLOSURE,
              };
            }
          } catch {
            // Fall through to fresh seed if ephemeral entry was invalid
          }
        }
        const fresh = cloneState(createInitialAfttSeedState());
        memoryFallback.set(storageKey, JSON.stringify(fresh));
        return {
          state: fresh,
          source: 'seed',
          recoveredFromInvalidState: false,
          status: currentStatus,
          warning: EPHEMERAL_STORAGE_DISCLOSURE,
        };
      }

      let raw: string | null;
      try {
        raw = backingStorage.getItem(storageKey);
      } catch (err) {
        const fresh = cloneState(createInitialAfttSeedState());
        const serialized = JSON.stringify(fresh);
        const msg = err instanceof Error ? err.message : 'Storage getItem threw an exception.';
        switchToFallback('STORAGE_READ_FAILED', msg, serialized);
        return {
          state: fresh,
          source: 'seed',
          recoveredFromInvalidState: true,
          status: currentStatus,
          warning: `${EPHEMERAL_STORAGE_DISCLOSURE} (Read error: ${msg})`,
        };
      }

      if (!raw) {
        const fresh = cloneState(createInitialAfttSeedState());
        const serialized = JSON.stringify(fresh);
        memoryFallback.set(storageKey, serialized);
        try {
          backingStorage.setItem(storageKey, serialized);
          return {
            state: fresh,
            source: 'seed',
            recoveredFromInvalidState: false,
            status: currentStatus,
          };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Storage setItem threw an exception.';
          switchToFallback('STORAGE_WRITE_FAILED', msg, serialized);
          return {
            state: fresh,
            source: 'seed',
            recoveredFromInvalidState: false,
            status: currentStatus,
            warning: `${EPHEMERAL_STORAGE_DISCLOSURE} (Write error: ${msg})`,
          };
        }
      }

      try {
        const parsed = JSON.parse(raw) as unknown;
        const validationError = validateAfttWorkspaceState(parsed);
        if (validationError) {
          const fresh = cloneState(createInitialAfttSeedState());
          const serialized = JSON.stringify(fresh);
          memoryFallback.set(storageKey, serialized);
          try {
            backingStorage.setItem(storageKey, serialized);
            currentStatus = buildStatus('LOCAL_STORAGE_PERSISTENT', 'CORRUPT_PAYLOAD_RECOVERED', validationError);
            return {
              state: fresh,
              source: 'seed',
              recoveredFromInvalidState: true,
              status: currentStatus,
              warning: `Recovered resettable seed after invalid persisted payload: ${validationError}`,
            };
          } catch (err) {
            const msg = err instanceof Error ? err.message : 'Storage setItem threw an exception.';
            switchToFallback('STORAGE_WRITE_FAILED', msg, serialized);
            return {
              state: fresh,
              source: 'seed',
              recoveredFromInvalidState: true,
              status: currentStatus,
              warning: `${EPHEMERAL_STORAGE_DISCLOSURE} (Write error after payload recovery: ${msg})`,
            };
          }
        }

        memoryFallback.set(storageKey, raw);
        return {
          state: parsed as AfttWorkspaceState,
          source: 'storage',
          recoveredFromInvalidState: false,
          status: currentStatus,
        };
      } catch {
        const fresh = cloneState(createInitialAfttSeedState());
        const serialized = JSON.stringify(fresh);
        memoryFallback.set(storageKey, serialized);
        try {
          backingStorage.setItem(storageKey, serialized);
          return {
            state: fresh,
            source: 'seed',
            recoveredFromInvalidState: true,
            status: currentStatus,
            warning: 'Recovered resettable seed after malformed JSON payload in synthetic storage.',
          };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Storage setItem threw an exception.';
          switchToFallback('STORAGE_WRITE_FAILED', msg, serialized);
          return {
            state: fresh,
            source: 'seed',
            recoveredFromInvalidState: true,
            status: currentStatus,
            warning: `${EPHEMERAL_STORAGE_DISCLOSURE} (Write error after JSON recovery: ${msg})`,
          };
        }
      }
    },

    saveState(nextState: AfttWorkspaceState): AfttPersistenceStatus {
      const validationError = validateAfttWorkspaceState(nextState);
      if (validationError) {
        throw new Error(`Refusing to persist invalid AFTT workspace state: ${validationError}`);
      }
      const serialized = JSON.stringify(nextState);
      memoryFallback.set(storageKey, serialized);

      if (!currentStatus.isPersistent || !backingStorage) {
        return currentStatus;
      }

      try {
        backingStorage.setItem(storageKey, serialized);
        currentStatus = buildStatus('LOCAL_STORAGE_PERSISTENT', 'NONE');
        return currentStatus;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Storage setItem threw an exception.';
        switchToFallback('STORAGE_WRITE_FAILED', msg, serialized);
        return currentStatus;
      }
    },

    resetState(): AfttWorkspaceState {
      const fresh = cloneState(createInitialAfttSeedState());
      const serialized = JSON.stringify(fresh);
      memoryFallback.set(storageKey, serialized);

      if (!backingStorage) {
        return fresh;
      }

      if (!currentStatus.isPersistent) {
        // Attempt non-fatal cleanup of stale entry if storage exists, while remaining explicitly ephemeral
        try {
          backingStorage.removeItem(storageKey);
        } catch {
          // Ignore storage cleanup errors when already operating in ephemeral fallback
        }
        return fresh;
      }

      try {
        backingStorage.removeItem(storageKey);
        backingStorage.setItem(storageKey, serialized);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Storage reset threw an exception.';
        switchToFallback('STORAGE_WRITE_FAILED', msg, serialized);
      }
      return fresh;
    },
  };
}
