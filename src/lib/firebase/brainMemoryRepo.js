import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore/lite';

import {
  normalizePersistedBrainMemorySnapshot,
} from '../../core/engine/indexPublic';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import { db } from './client';

const BRAIN_MEMORY_DOCUMENT_ID = 'current';

function getBrainMemoryRef(uid) {
  return doc(db, 'users', uid, 'brain_memory', BRAIN_MEMORY_DOCUMENT_ID);
}

export async function loadPersistedBrainMemory(uid, options = {}) {
  if (!uid) return null;

  const result = await readWithFirebaseSession({
    operationName: 'load_persisted_brain_memory',
    uid,
    dedupeKeyParts: [uid, BRAIN_MEMORY_DOCUMENT_ID],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: options?.fallbackData || null,
    maxRetries: 2,
    run: async () => {
      const snapshot = await getDoc(getBrainMemoryRef(uid));
      if (!snapshot.exists()) return null;
      return normalizePersistedBrainMemorySnapshot(snapshot.data());
    },
  });

  return unwrapFirebaseReadResult(result, options?.fallbackData || null);
}

export async function savePersistedBrainMemory(uid, snapshotInput = {}) {
  if (!uid) return null;

  const snapshot = normalizePersistedBrainMemorySnapshot(snapshotInput);
  if (!snapshot) {
    const error = new Error('Persisted Brain memory payload is invalid or incompatible.');
    error.code = 'invalid-argument';
    throw error;
  }

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_persisted_brain_memory',
    uid,
    dedupeKeyParts: [uid, snapshot.sourceFingerprint],
    priority: FIREBASE_WRITE_PRIORITY.background,
    idempotencyKey: `brain_memory:${uid}:${snapshot.sourceFingerprint}`,
    maxRetries: 2,
    run: () => setDoc(
      getBrainMemoryRef(uid),
      {
        ...snapshot,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    ),
  }), 'Unable to save Brain memory right now.');

  return snapshot;
}

export const brainMemoryRepoContract = Object.freeze({
  collection: 'brain_memory',
  documentId: BRAIN_MEMORY_DOCUMENT_ID,
});
