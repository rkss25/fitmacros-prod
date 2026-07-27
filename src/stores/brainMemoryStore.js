import { create } from 'zustand';

import {
  buildPersistedBrainMemorySnapshot,
  normalizePersistedBrainMemorySnapshot,
} from '../core/engine/indexPublic';
import { getTodayKey } from '../lib/utils/date';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { trackBrainMemoryOutcome } from '../lib/observability/brainTelemetry';

const WRITE_THROTTLE_MS = 15 * 60 * 1000;
let pendingWriteTimer = null;
let pendingWriteRequest = null;

function clearPendingWriteTimer() {
  if (pendingWriteTimer && typeof window !== 'undefined') {
    window.clearTimeout(pendingWriteTimer);
  }
  pendingWriteTimer = null;
  pendingWriteRequest = null;
}

function getSnapshotFingerprint(snapshot = null) {
  return String(snapshot?.sourceFingerprint || '').trim();
}

async function commitSnapshot(set, get, uid, snapshot) {
  const requestUid = String(uid || '').trim();
  if (!requestUid || get().brainMemoryUserId !== requestUid) {
    return { status: 'skipped', reason: 'brain_memory_user_changed' };
  }

  safeSetStoreState(
    set,
    {
      brainMemorySaving: true,
      brainMemoryError: '',
      brainMemoryPendingFingerprint: getSnapshotFingerprint(snapshot),
    },
    { storeName: 'brainMemoryStore', actionName: 'persist_brain_memory_start' }
  );

  try {
    const { savePersistedBrainMemory } = await import('../lib/firebase/brainMemoryRepo');
    const saved = await savePersistedBrainMemory(requestUid, snapshot);

    if (get().brainMemoryUserId !== requestUid) {
      return { status: 'skipped', reason: 'brain_memory_user_changed_after_write' };
    }

    safeSetStoreState(
      set,
      {
        persistedBrainMemory: saved,
        brainMemorySaving: false,
        brainMemoryError: '',
        brainMemoryLastWriteAt: Date.now(),
        brainMemoryLastSavedFingerprint: getSnapshotFingerprint(saved),
        brainMemoryPendingFingerprint: '',
      },
      { storeName: 'brainMemoryStore', actionName: 'persist_brain_memory_success' }
    );

    trackBrainMemoryOutcome('write', {
      status: 'saved',
      hasSnapshot: true,
      patternCount: saved?.patterns?.length || 0,
    }, { scopeKey: requestUid });
    return { status: 'saved', snapshot: saved };
  } catch (error) {
    reportError(error, {
      area: 'brain_memory',
      action: 'persist_brain_memory',
    });

    safeSetStoreState(
      set,
      {
        brainMemorySaving: false,
        brainMemoryError: getUserFacingNetworkMessage(
          error,
          'Unable to save Brain memory right now.'
        ),
        brainMemoryPendingFingerprint: '',
      },
      { storeName: 'brainMemoryStore', actionName: 'persist_brain_memory_failure' }
    );

    trackBrainMemoryOutcome('write', { status: 'failed', reason: error?.code || 'write_failed' }, { scopeKey: requestUid });
    return { status: 'failed', error };
  }
}

function scheduleSnapshotWrite(set, get, uid, snapshot, delayMs) {
  pendingWriteRequest = { uid, snapshot };
  safeSetStoreState(
    set,
    { brainMemoryPendingFingerprint: getSnapshotFingerprint(snapshot) },
    { storeName: 'brainMemoryStore', actionName: 'schedule_brain_memory_write' }
  );

  if (typeof window === 'undefined') {
    return { status: 'scheduled', reason: 'brain_memory_write_deferred_without_window' };
  }

  if (pendingWriteTimer) {
    return { status: 'scheduled', reason: 'brain_memory_latest_snapshot_replaced' };
  }

  pendingWriteTimer = window.setTimeout(async () => {
    const request = pendingWriteRequest;
    pendingWriteTimer = null;
    pendingWriteRequest = null;
    if (!request) return;
    await commitSnapshot(set, get, request.uid, request.snapshot);
  }, Math.max(delayMs, 0));

  return { status: 'scheduled', reason: 'brain_memory_write_throttled' };
}

export const useBrainMemoryStore = create((set, get) => ({
  brainMemoryUserId: '',
  persistedBrainMemory: null,
  brainMemoryLoading: false,
  brainMemorySaving: false,
  brainMemoryError: '',
  brainMemoryLoaded: false,
  brainMemoryLastFetchedAt: 0,
  brainMemoryLastWriteAt: 0,
  brainMemoryLastSavedFingerprint: '',
  brainMemoryPendingFingerprint: '',

  loadBrainMemory: async (uid, options = {}) => {
    const requestUid = String(uid || '').trim();
    if (!requestUid) return null;

    const force = Boolean(options?.force);
    const currentState = get();
    if (
      !force
      && currentState.brainMemoryLoaded
      && currentState.brainMemoryUserId === requestUid
    ) {
      return currentState.persistedBrainMemory;
    }

    const isUserSwitch = Boolean(
      currentState.brainMemoryUserId
      && currentState.brainMemoryUserId !== requestUid
    );
    if (isUserSwitch) {
      clearPendingWriteTimer();
    }

    safeSetStoreState(
      set,
      {
        brainMemoryUserId: requestUid,
        persistedBrainMemory: isUserSwitch ? null : currentState.persistedBrainMemory,
        brainMemoryLoading: true,
        brainMemorySaving: isUserSwitch ? false : currentState.brainMemorySaving,
        brainMemoryError: '',
        brainMemoryLoaded: isUserSwitch ? false : currentState.brainMemoryLoaded,
        brainMemoryLastFetchedAt: isUserSwitch ? 0 : currentState.brainMemoryLastFetchedAt,
        brainMemoryLastWriteAt: isUserSwitch ? 0 : currentState.brainMemoryLastWriteAt,
        brainMemoryLastSavedFingerprint: isUserSwitch
          ? ''
          : currentState.brainMemoryLastSavedFingerprint,
        brainMemoryPendingFingerprint: isUserSwitch
          ? ''
          : currentState.brainMemoryPendingFingerprint,
      },
      { storeName: 'brainMemoryStore', actionName: 'load_brain_memory_start' }
    );

    try {
      const { loadPersistedBrainMemory } = await import('../lib/firebase/brainMemoryRepo');
      const loaded = normalizePersistedBrainMemorySnapshot(
        await loadPersistedBrainMemory(requestUid, {
          fallbackData: currentState.brainMemoryUserId === requestUid
            ? currentState.persistedBrainMemory
            : null,
        })
      );

      if (get().brainMemoryUserId !== requestUid) {
        return null;
      }

      safeSetStoreState(
        set,
        {
          persistedBrainMemory: loaded,
          brainMemoryLoading: false,
          brainMemoryError: '',
          brainMemoryLoaded: true,
          brainMemoryLastFetchedAt: Date.now(),
          brainMemoryLastSavedFingerprint: getSnapshotFingerprint(loaded),
        },
        { storeName: 'brainMemoryStore', actionName: 'load_brain_memory_success' }
      );

      trackBrainMemoryOutcome('load', {
        status: loaded ? 'loaded' : 'empty',
        hasSnapshot: Boolean(loaded),
        patternCount: loaded?.patterns?.length || 0,
      }, { scopeKey: requestUid });
      return loaded;
    } catch (error) {
      reportError(error, {
        area: 'brain_memory',
        action: 'load_brain_memory',
      });

      if (get().brainMemoryUserId === requestUid) {
        safeSetStoreState(
          set,
          {
            brainMemoryLoading: false,
            brainMemoryLoaded: true,
            brainMemoryError: options?.quiet
              ? get().brainMemoryError
              : getUserFacingNetworkMessage(error, 'Unable to load Brain memory right now.'),
          },
          { storeName: 'brainMemoryStore', actionName: 'load_brain_memory_failure' }
        );
      }

      trackBrainMemoryOutcome('load', { status: 'failed', reason: error?.code || 'load_failed' }, { scopeKey: requestUid });
      return currentState.brainMemoryUserId === requestUid
        ? currentState.persistedBrainMemory
        : null;
    }
  },

  syncBrainMemory: async (uid, memory, options = {}) => {
    const requestUid = String(uid || '').trim();
    if (!requestUid || get().brainMemoryUserId !== requestUid) {
      return { status: 'skipped', reason: 'brain_memory_user_not_ready' };
    }

    const previous = get().persistedBrainMemory;
    const snapshot = buildPersistedBrainMemorySnapshot(memory, previous, {
      todayKey: options?.todayKey || getTodayKey(),
    });

    if (!snapshot) {
      trackBrainMemoryOutcome('write', { status: 'skipped', reason: 'brain_memory_snapshot_unavailable' }, { scopeKey: requestUid });
      return { status: 'skipped', reason: 'brain_memory_snapshot_unavailable' };
    }
    if (!snapshot.shouldPersist) {
      trackBrainMemoryOutcome('write', { status: 'skipped', reason: snapshot.persistenceReason }, { scopeKey: requestUid });
      return { status: 'skipped', reason: snapshot.persistenceReason };
    }

    const fingerprint = getSnapshotFingerprint(snapshot);
    if (!fingerprint || fingerprint === getSnapshotFingerprint(previous)) {
      trackBrainMemoryOutcome('write', { status: 'skipped', reason: 'brain_memory_unchanged' }, { scopeKey: requestUid });
      return { status: 'skipped', reason: 'brain_memory_unchanged' };
    }
    if (fingerprint === get().brainMemoryPendingFingerprint) {
      return { status: 'scheduled', reason: 'brain_memory_write_already_pending' };
    }

    const force = Boolean(options?.force);
    const elapsedSinceWrite = Date.now() - Number(get().brainMemoryLastWriteAt || 0);
    if (!force && get().brainMemoryLastWriteAt && elapsedSinceWrite < WRITE_THROTTLE_MS) {
      return scheduleSnapshotWrite(
        set,
        get,
        requestUid,
        snapshot,
        WRITE_THROTTLE_MS - elapsedSinceWrite
      );
    }

    return commitSnapshot(set, get, requestUid, snapshot);
  },

  clearBrainMemory: () => {
    clearPendingWriteTimer();
    safeSetStoreState(
      set,
      {
        brainMemoryUserId: '',
        persistedBrainMemory: null,
        brainMemoryLoading: false,
        brainMemorySaving: false,
        brainMemoryError: '',
        brainMemoryLoaded: false,
        brainMemoryLastFetchedAt: 0,
        brainMemoryLastWriteAt: 0,
        brainMemoryLastSavedFingerprint: '',
        brainMemoryPendingFingerprint: '',
      },
      { storeName: 'brainMemoryStore', actionName: 'clear_brain_memory' }
    );
  },
}));

export function clearBrainMemoryPendingWriteForTests() {
  clearPendingWriteTimer();
}

export const brainMemoryStoreConfig = Object.freeze({
  writeThrottleMs: WRITE_THROTTLE_MS,
});
