import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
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
  buildUserPreferencesPatch,
} from './securityContract';
import { normalizeUserDocumentForRead } from './schemaCompatibility';
import { db } from './client';

function buildLocallyMergedUserDocument(uid, existingProfile, patch) {
  const mergedDocument = {
    ...(existingProfile || {}),
    ...patch,
    updatedAt: new Date(),
  };

  return normalizeUserDocumentForRead(uid, mergedDocument);
}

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

export async function ensureUserProfileBootstrap(user) {
  const existing = await getUserProfile(user.uid);

  if (existing) {
    return {
      profile: existing,
      wasCreated: false,
    };
  }

  const profile = await createUserProfile(user);

  return {
    profile,
    wasCreated: true,
  };
}

export async function ensureUserProfile(user) {
  const result = await ensureUserProfileBootstrap(user);
  return result.profile;
}

export async function saveUserProfile(uid, profileInput, existingProfile = null) {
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

  if (existingProfile) {
    return buildLocallyMergedUserDocument(uid, existingProfile, {
      ...buildUserProfilePatch(safeProfile),
    });
  }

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

export async function setUserOnboardingCompleted(
  uid,
  completed = true,
  existingProfile = null,
  metadata = {}
) {
  const ref = doc(db, 'users', uid);
  const onboardingPatch = buildUserOnboardingPatch(completed, metadata);

  await runResilientWrite({
    operationName: 'set_user_onboarding_completed',
    dedupeKeyParts: [uid, Boolean(completed)],
    action: () =>
      setDoc(
        ref,
        {
          ...onboardingPatch,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  });

  if (existingProfile) {
    return buildLocallyMergedUserDocument(uid, existingProfile, onboardingPatch);
  }

  return getUserProfile(uid);
}

export async function saveUserPreferences(uid, preferences = {}) {
  if (!uid) return;

  const ref = doc(db, 'users', uid);
  const payload = {
    ...buildUserPreferencesPatch(preferences),
    updatedAt: serverTimestamp(),
  };

  // updateDoc (not setDoc) is required here — dot-notation keys in the payload
  // are only resolved into nested field paths by updateDoc. setDoc treats them
  // as literal top-level field names, which would silently write the wrong data.
  await runResilientWrite({
    operationName: 'save_user_preferences',
    dedupeKeyParts: [uid, JSON.stringify(preferences)],
    action: () => updateDoc(ref, payload),
  });
}

// FILE: /src/lib/firebase/profileRepo.js
