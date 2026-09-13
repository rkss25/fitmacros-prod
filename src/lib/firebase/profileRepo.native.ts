import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';

import { sanitizeProfileForWrite } from '../../domain/profile';
import {
  assertNoProtectedUserFields,
  buildCanonicalUserDocument,
  buildUserActivityPatch,
  buildUserBootstrapDocument,
  buildUserOnboardingPatch,
  buildUserPreferencesPatch,
  buildUserProfilePatch,
  CLIENT_MUTATION_SCOPES,
} from './securityContract';
import { normalizeUserDocumentForRead } from './schemaCompatibility';

const MAX_PROFILE_PHOTO_URL_LENGTH = 800000;

function isValidFirestoreTimestamp(value: unknown) {
  return Boolean(value && typeof value === 'object' && typeof (value as { toDate?: unknown }).toDate === 'function');
}

function getExistingCreatedAt(snapshot: { exists(): boolean; data(): Record<string, unknown> | undefined }) {
  if (!snapshot.exists()) return serverTimestamp();
  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

function isPermissionDeniedError(error: unknown) {
  const code = String((error as { code?: string } | null)?.code || '').toLowerCase();
  const message = String((error as Error | null)?.message || '').toLowerCase();
  return code.includes('permission-denied') || message.includes('missing or insufficient permissions');
}

function buildRulesSafePatch(patch: Record<string, unknown>) {
  return { ...patch, updatedAt: serverTimestamp() };
}

function buildLocallyMergedUserDocument(uid: string, existingProfile: Record<string, unknown>, patch: Record<string, unknown>) {
  return normalizeUserDocumentForRead(uid, { ...existingProfile, ...patch, updatedAt: new Date() });
}

async function getRawUserSnapshot(uid: string) {
  const ref = doc(getFirestore(), 'users', uid);
  const snap = await getDoc(ref);
  return { ref, snap, data: snap.exists() ? snap.data() : null };
}

export async function getUserProfile(uid: string) {
  if (!uid) return null;
  const ref = doc(getFirestore(), 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? normalizeUserDocumentForRead(snap.id, snap.data()) : null;
}

export async function createUserProfile(user: Record<string, unknown>) {
  const uid = String(user?.uid || '').trim();
  if (!uid) throw new Error('A Firebase user ID is required to create a profile.');
  const ref = doc(getFirestore(), 'users', uid);
  const profile = buildUserBootstrapDocument(user);
  await setDoc(ref, {
    ...profile,
    lastActiveAt: serverTimestamp(),
    lastActiveSource: 'profile_create',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  return normalizeUserDocumentForRead(uid, profile);
}

export async function ensureUserProfileBootstrap(user: Record<string, unknown>) {
  const uid = String(user?.uid || '').trim();
  const existing = await getUserProfile(uid);
  if (existing) return { profile: existing, wasCreated: false };
  return { profile: await createUserProfile(user), wasCreated: true };
}

export async function ensureUserProfile(user: Record<string, unknown>) {
  return (await ensureUserProfileBootstrap(user)).profile;
}

export async function touchUserActivity(uid: string, options: Record<string, unknown> = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return { skipped: true, reason: 'missing_uid' };
  const source = String(options?.source || 'app_bootstrap').trim() || 'app_bootstrap';
  const ref = doc(getFirestore(), 'users', safeUid);
  await updateDoc(ref, {
    ...buildUserActivityPatch(source),
    lastActiveAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { touched: true };
}

export async function saveUserProfile(
  uid: string,
  profileInput: Record<string, unknown>,
  existingProfile: Record<string, unknown> | null = null,
) {
  assertNoProtectedUserFields(profileInput, 'Profile save');
  const safeProfile = sanitizeProfileForWrite(profileInput);
  const patch = buildUserProfilePatch(safeProfile);
  const { ref, snap, data } = await getRawUserSnapshot(uid);
  const payload = buildCanonicalUserDocument({
    uid,
    existingUser: data,
    profile: safeProfile,
    writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
    createdAt: getExistingCreatedAt(snap),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(ref, payload);
  } catch (error) {
    if (!snap.exists() || !isPermissionDeniedError(error)) throw error;
    await setDoc(ref, buildRulesSafePatch(patch), { merge: true });
  }

  return existingProfile
    ? buildLocallyMergedUserDocument(uid, existingProfile, patch)
    : getUserProfile(uid);
}

function clampProfilePhotoFocusPercent(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, Math.round(number)));
}

function normalizeProfilePhotoFocus(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  return {
    x: clampProfilePhotoFocusPercent(record.x ?? record.focusX ?? 50),
    y: clampProfilePhotoFocusPercent(record.y ?? record.focusY ?? 50),
  };
}

export async function updateUserPhotoURL(uid: string, photoURL = '', profilePhotoFocus: unknown = null) {
  if (!uid) return null;
  const safePhotoURL = String(photoURL || '').trim();
  if (safePhotoURL.length > MAX_PROFILE_PHOTO_URL_LENGTH) throw new Error('Choose a smaller profile photo.');
  await setDoc(doc(getFirestore(), 'users', uid), {
    photoURL: safePhotoURL,
    profilePhotoFocus: normalizeProfilePhotoFocus(profilePhotoFocus),
    schemaVersion: 1,
    writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  return getUserProfile(uid);
}

export async function setUserOnboardingCompleted(
  uid: string,
  completed = true,
  existingProfile: Record<string, unknown> | null = null,
  metadata: Record<string, unknown> = {},
) {
  const onboardingPatch = buildUserOnboardingPatch(completed, metadata);
  const { ref, snap, data } = await getRawUserSnapshot(uid);
  const payload = buildCanonicalUserDocument({
    uid,
    existingUser: data,
    onboardingCompleted: Boolean(completed),
    writeScope: CLIENT_MUTATION_SCOPES.USER_ONBOARDING,
    createdAt: getExistingCreatedAt(snap),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(ref, payload);
  } catch (error) {
    if (!snap.exists() || !isPermissionDeniedError(error)) throw error;
    await setDoc(ref, buildRulesSafePatch(onboardingPatch), { merge: true });
  }

  return existingProfile
    ? buildLocallyMergedUserDocument(uid, existingProfile, onboardingPatch)
    : getUserProfile(uid);
}

export async function saveUserPreferences(uid: string, preferences: Record<string, unknown> = {}) {
  if (!uid) return;
  await updateDoc(doc(getFirestore(), 'users', uid), {
    ...buildUserPreferencesPatch(preferences),
    updatedAt: serverTimestamp(),
  });
}
