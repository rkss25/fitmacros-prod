import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore/lite';
import { sanitizeProfileForWrite } from '../../domain/profile';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import {
  assertNoProtectedUserFields,
  buildUserActivityPatch,
  buildUserBootstrapDocument,
  buildUserOnboardingPatch,
  buildUserProfilePatch,
  buildUserPreferencesPatch,
  buildCanonicalUserDocument,
  CLIENT_MUTATION_SCOPES,
} from './securityContract';
import { normalizeUserDocumentForRead } from './schemaCompatibility';
import { auth, db, appRuntimeConfig } from './client';
import { logWarn } from '../observability/logger';

const USER_ACTIVITY_TOUCH_THROTTLE_MS = 24 * 60 * 60 * 1000;
const USER_ACTIVITY_STORAGE_PREFIX = 'fitmacros:last-active-touch';
const MAX_PROFILE_PHOTO_URL_LENGTH = 800000;

function getUserActivityStorageKey(uid) {
  return `${USER_ACTIVITY_STORAGE_PREFIX}:${uid}`;
}

function getStoredUserActivityTouchMs(uid) {
  if (!uid || typeof window === 'undefined') return 0;

  const rawValue = window.localStorage?.getItem(getUserActivityStorageKey(uid));
  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function rememberUserActivityTouch(uid, atMs = Date.now()) {
  if (!uid || typeof window === 'undefined') return;

  try {
    window.localStorage?.setItem(getUserActivityStorageKey(uid), String(atMs));
  } catch {
    // Activity tracking is best-effort and must never block the app.
  }
}

function shouldTouchUserActivity(uid, nowMs = Date.now()) {
  if (!uid) return false;

  const lastTouchMs = getStoredUserActivityTouchMs(uid);
  return !lastTouchMs || nowMs - lastTouchMs >= USER_ACTIVITY_TOUCH_THROTTLE_MS;
}

function isValidFirestoreTimestamp(value) {
  return Boolean(value && typeof value === 'object' && typeof value.toDate === 'function');
}

function getExistingCreatedAt(snapshot) {
  if (!snapshot.exists()) return serverTimestamp();

  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

function isPermissionDeniedError(error) {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();

  return (
    code.includes('permission-denied') ||
    message.includes('missing or insufficient permissions')
  );
}

function getPayloadKeys(payload) {
  return payload && typeof payload === 'object' ? Object.keys(payload).sort() : [];
}

function getNestedKeys(payload, key) {
  const nested = payload && typeof payload === 'object' ? payload[key] : null;
  return nested && typeof nested === 'object' ? Object.keys(nested).sort() : [];
}

function getSafeError(error) {
  return {
    code: error?.code || '',
    name: error?.name || '',
    message: error?.message || '',
  };
}

function logUserWriteDiagnostic(eventName, details = {}) {
  const authUid = auth.currentUser?.uid || '';
  const pathUid = details.pathUid || '';
  const payload = details.payload || null;
  const safeDetails = {
    event: eventName,
    projectId: appRuntimeConfig?.firebase?.config?.projectId || '',
    authReady: Boolean(auth.currentUser),
    authUid,
    pathUid,
    uidMatches: Boolean(authUid && pathUid && authUid === pathUid),
    docExists: details.docExists,
    payloadKeys: getPayloadKeys(payload),
    schemaVersion: payload?.schemaVersion,
    writeScope: payload?.writeScope,
    profileKeys: getNestedKeys(payload, 'profile'),
    activeTargetKeys: getNestedKeys(payload, 'activeTarget'),
    fallbackKeys: getPayloadKeys(details.fallbackPayload),
    error: details.error ? getSafeError(details.error) : undefined,
  };

  const diagnosticsEnabled = Boolean(
    appRuntimeConfig?.firebase?.logLevel === 'debug' ||
      appRuntimeConfig?.observability?.analyticsDebug
  );

  if (!diagnosticsEnabled) {
    return;
  }

  logWarn('Firestore user write diagnostic.', safeDetails);
}

function buildRulesSafePatch(patch) {
  return {
    ...patch,
    updatedAt: serverTimestamp(),
  };
}

async function getRawUserSnapshot(uid) {
  const ref = doc(db, 'users', uid);
      let snap;
      try {
        snap = await getDoc(ref);
      } catch (error) {
        logUserWriteDiagnostic('get_user_profile_failed', {
          pathUid: uid,
          docExists: undefined,
          error,
        });
        throw error;
      }
  return { ref, snap, data: snap.exists() ? snap.data() : null };
}

function buildLocallyMergedUserDocument(uid, existingProfile, patch) {
  const mergedDocument = {
    ...(existingProfile || {}),
    ...patch,
    updatedAt: new Date(),
  };

  return normalizeUserDocumentForRead(uid, mergedDocument);
}

export async function getUserProfile(uid) {
  const result = await readWithFirebaseSession({
    operationName: 'get_user_profile',
    uid,
    dedupeKeyParts: [uid],
    priority: FIREBASE_READ_PRIORITY.critical,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
    maxRetries: 2,
    run: async () => {
      const ref = doc(db, 'users', uid);
      let snap;
      try {
        snap = await getDoc(ref);
      } catch (error) {
        logUserWriteDiagnostic('get_user_profile_failed', {
          pathUid: uid,
          docExists: undefined,
          error,
        });
        throw error;
      }

      if (!snap.exists()) {
        return null;
      }

      return normalizeUserDocumentForRead(snap.id, snap.data());
    },
  });

  return unwrapFirebaseReadResult(result, null);
}

export async function createUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  const profile = buildUserBootstrapDocument(user);
  const payload = {
    ...profile,
    lastActiveAt: serverTimestamp(),
    lastActiveSource: 'profile_create',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'create_user_profile',
    uid: user.uid,
    dedupeKeyParts: [user.uid],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `profile:create:${user.uid}`,
    run: async () => {
      logUserWriteDiagnostic('create_user_profile_attempt', {
        pathUid: user.uid,
        docExists: false,
        payload,
      });

      try {
        await setDoc(ref, payload, { merge: true });
        logUserWriteDiagnostic('create_user_profile_success', {
          pathUid: user.uid,
          docExists: false,
          payload,
        });
      } catch (error) {
        logUserWriteDiagnostic('create_user_profile_failed', {
          pathUid: user.uid,
          docExists: false,
          payload,
          error,
        });
        throw error;
      }
    },
  }), 'Unable to create your profile right now.');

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

export async function touchUserActivity(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  const source = String(options?.source || 'app_bootstrap').trim() || 'app_bootstrap';
  const force = Boolean(options?.force);

  if (!safeUid) {
    return { skipped: true, reason: 'missing_uid' };
  }

  if (!force && !shouldTouchUserActivity(safeUid)) {
    return { skipped: true, reason: 'throttled' };
  }

  const ref = doc(db, 'users', safeUid);
  const payload = {
    ...buildUserActivityPatch(source),
    lastActiveAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(ref, payload);
    rememberUserActivityTouch(safeUid);
    return { touched: true };
  } catch (error) {
    logUserWriteDiagnostic('touch_user_activity_failed', {
      pathUid: safeUid,
      docExists: undefined,
      payload,
      error,
    });

    throw error;
  }
}

export async function saveUserProfile(uid, profileInput, existingProfile = null) {
  assertNoProtectedUserFields(profileInput, 'Profile save');

  const safeProfile = sanitizeProfileForWrite(profileInput);
  const patch = buildUserProfilePatch(safeProfile);

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_user_profile',
    uid,
    dedupeKeyParts: [uid, safeProfile],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `profile:save:${uid}`,
    run: async () => {
      const { ref, snap, data } = await getRawUserSnapshot(uid);
      const payload = buildCanonicalUserDocument({
        uid,
        existingUser: data,
        profile: safeProfile,
        writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
        createdAt: getExistingCreatedAt(snap),
        updatedAt: serverTimestamp(),
      });

      logUserWriteDiagnostic('save_user_profile_canonical_attempt', {
        pathUid: uid,
        docExists: snap.exists(),
        payload,
      });

      try {
        await setDoc(ref, payload);
        logUserWriteDiagnostic('save_user_profile_canonical_success', {
          pathUid: uid,
          docExists: snap.exists(),
          payload,
        });
      } catch (error) {
        logUserWriteDiagnostic('save_user_profile_canonical_failed', {
          pathUid: uid,
          docExists: snap.exists(),
          payload,
          error,
        });

        if (!snap.exists() || !isPermissionDeniedError(error)) {
          throw error;
        }

        const fallbackPayload = buildRulesSafePatch(patch);
        logUserWriteDiagnostic('save_user_profile_fallback_attempt', {
          pathUid: uid,
          docExists: true,
          fallbackPayload,
        });

        try {
          await setDoc(ref, fallbackPayload, { merge: true });
          logUserWriteDiagnostic('save_user_profile_fallback_success', {
            pathUid: uid,
            docExists: true,
            fallbackPayload,
          });
        } catch (fallbackError) {
          logUserWriteDiagnostic('save_user_profile_fallback_failed', {
            pathUid: uid,
            docExists: true,
            fallbackPayload,
            error: fallbackError,
          });
          throw fallbackError;
        }
      }
    },
  }), 'Unable to save your profile right now.');

  if (existingProfile) {
    return buildLocallyMergedUserDocument(uid, existingProfile, patch);
  }

  return getUserProfile(uid);
}





function normalizeProfilePhotoFocus(value) {
  if (!value || typeof value !== 'object') return null;
  return {
    x: clampProfilePhotoFocusPercent(value.x ?? value.focusX ?? 50),
    y: clampProfilePhotoFocusPercent(value.y ?? value.focusY ?? 50),
  };
}

function clampProfilePhotoFocusPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, Math.round(number)));
}

export async function updateUserPhotoURL(uid, photoURL = '', profilePhotoFocus = null) {
  const safePhotoURL = String(photoURL || '').trim();
  const safeProfilePhotoFocus = normalizeProfilePhotoFocus(profilePhotoFocus);

  if (!uid) {
    return null;
  }

  if (safePhotoURL.length > MAX_PROFILE_PHOTO_URL_LENGTH) {
    throw new Error('Choose a smaller profile photo.');
  }

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'update_user_profile_photo',
    uid,
    dedupeKeyParts: [uid, safePhotoURL, safeProfilePhotoFocus?.x ?? 'null', safeProfilePhotoFocus?.y ?? 'null'],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `profile:photo:${uid}`,
    run: async () => {
      const ref = doc(db, 'users', uid);
      await setDoc(ref, {
        photoURL: safePhotoURL,
        profilePhotoFocus: safeProfilePhotoFocus,
        schemaVersion: 1,
        writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    },
  }), 'Unable to update your profile photo right now.');

  const latestProfile = await getUserProfile(uid);
  return latestProfile;
}

export async function setUserOnboardingCompleted(
  uid,
  completed = true,
  existingProfile = null,
  metadata = {}
) {
  const onboardingPatch = buildUserOnboardingPatch(completed, metadata);

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'set_user_onboarding_completed',
    uid,
    dedupeKeyParts: [uid, Boolean(completed)],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `profile:onboarding:${uid}:${Boolean(completed)}`,
    run: async () => {
      const { ref, snap, data } = await getRawUserSnapshot(uid);
      const payload = buildCanonicalUserDocument({
        uid,
        existingUser: data,
        onboardingCompleted: Boolean(completed),
        writeScope: CLIENT_MUTATION_SCOPES.USER_ONBOARDING,
        createdAt: getExistingCreatedAt(snap),
        updatedAt: serverTimestamp(),
      });

      logUserWriteDiagnostic('set_user_onboarding_completed_canonical_attempt', {
        pathUid: uid,
        docExists: snap.exists(),
        payload,
      });

      try {
        await setDoc(ref, payload);
        logUserWriteDiagnostic('set_user_onboarding_completed_canonical_success', {
          pathUid: uid,
          docExists: snap.exists(),
          payload,
        });
      } catch (error) {
        logUserWriteDiagnostic('set_user_onboarding_completed_canonical_failed', {
          pathUid: uid,
          docExists: snap.exists(),
          payload,
          error,
        });

        if (!snap.exists() || !isPermissionDeniedError(error)) {
          throw error;
        }

        const fallbackPayload = buildRulesSafePatch(onboardingPatch);
        logUserWriteDiagnostic('set_user_onboarding_completed_fallback_attempt', {
          pathUid: uid,
          docExists: true,
          fallbackPayload,
        });

        try {
          await setDoc(ref, fallbackPayload, { merge: true });
          logUserWriteDiagnostic('set_user_onboarding_completed_fallback_success', {
            pathUid: uid,
            docExists: true,
            fallbackPayload,
          });
        } catch (fallbackError) {
          logUserWriteDiagnostic('set_user_onboarding_completed_fallback_failed', {
            pathUid: uid,
            docExists: true,
            fallbackPayload,
            error: fallbackError,
          });
          throw fallbackError;
        }
      }
    },
  }), 'Unable to update onboarding status right now.');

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
  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_user_preferences',
    uid,
    dedupeKeyParts: [uid, JSON.stringify(preferences)],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `profile:preferences:${uid}`,
    run: () => updateDoc(ref, payload),
  }), 'Unable to save your preferences right now.');
}

// FILE: /src/lib/firebase/profileRepo.js
