import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { sanitizeProfileForWrite } from '../../domain/profile';
import { runResilientWrite } from '../network/resilientFirestore';
import { runResilientRead } from '../network/resilientReads';
import { criticalReadPolicies } from '../network/readPolicy';
import {
  assertNoProtectedUserFields,
  buildUserBootstrapDocument,
  buildUserOnboardingPatch,
  buildUserProfilePatch,
  buildUserAutoLogPatch,
} from './securityContract';
import { normalizeUserDocumentForRead } from './schemaCompatibility';
import { db } from './client';

export async function getUserProfile(uid) {
  return runResilientRead({
    operationName: 'get_user_profile',
    dedupeKeyParts: [uid],
    fallbackMessage: 'Unable to load your profile right now.',
    ...criticalReadPolicies.getUserProfile,
    action: async () => {
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        return null;
      }

      return normalizeUserDocumentForRead(snap.id, snap.data());
    },
  });
}

export async function createUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  const profile = buildUserBootstrapDocument(user);

  await runResilientWrite({
    operationName: 'create_user_profile',
    dedupeKeyParts: [user.uid],
    action: () =>
      setDoc(
        ref,
        {
          ...profile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  });

  return normalizeUserDocumentForRead(user.uid, profile);
}

export async function ensureUserProfile(user) {
  const existing = await getUserProfile(user.uid);

  if (existing) {
    return existing;
  }

  return createUserProfile(user);
}

export async function saveUserProfile(uid, profileInput) {
  assertNoProtectedUserFields(profileInput, 'Profile save');

  const ref = doc(db, 'users', uid);
  const safeProfile = sanitizeProfileForWrite(profileInput);
  const payload = {
    ...buildUserProfilePatch(safeProfile),
    updatedAt: serverTimestamp(),
  };

  await runResilientWrite({
    operationName: 'save_user_profile',
    dedupeKeyParts: [uid, safeProfile],
    action: () => setDoc(ref, payload, { merge: true }),
  });

  return getUserProfile(uid);
}


export async function saveUserAutoLogState(uid, autoLogInput) {
  assertNoProtectedUserFields(autoLogInput, 'Auto-log save');

  const ref = doc(db, 'users', uid);
  const payload = {
    ...buildUserAutoLogPatch(autoLogInput),
    updatedAt: serverTimestamp(),
  };

  await runResilientWrite({
    operationName: 'save_user_auto_log_state',
    dedupeKeyParts: [uid, payload.autoLog],
    action: () => setDoc(ref, payload, { merge: true }),
  });

  return payload.autoLog;
}

export async function setUserOnboardingCompleted(uid, completed = true) {
  const ref = doc(db, 'users', uid);

  await runResilientWrite({
    operationName: 'set_user_onboarding_completed',
    dedupeKeyParts: [uid, Boolean(completed)],
    action: () =>
      setDoc(
        ref,
        {
          ...buildUserOnboardingPatch(completed),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  });

  return getUserProfile(uid);
}

// FILE: /src/lib/firebase/profileRepo.js
