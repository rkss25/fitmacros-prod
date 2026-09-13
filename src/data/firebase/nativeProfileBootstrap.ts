import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

import type { AuthUserLike } from '@/platform/auth/authService.contract';
import { normalizeUserDocumentForRead } from '@/lib/firebase/schemaCompatibility';
import { buildUserBootstrapDocument } from '@/lib/firebase/securityContract';

export type NativeProfileBootstrapResult = Readonly<{
  profile: Record<string, unknown> | null;
  wasCreated: boolean;
}>;

export async function ensureNativeUserProfileBootstrap(
  user: AuthUserLike,
): Promise<NativeProfileBootstrapResult> {
  const uid = String(user?.uid || '').trim();
  if (!uid) {
    throw new Error('A Firebase user ID is required to bootstrap the native profile.');
  }

  const reference = doc(getFirestore(), 'users', uid);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) {
    return Object.freeze({
      profile: normalizeUserDocumentForRead(uid, snapshot.data()) as Record<string, unknown> | null,
      wasCreated: false,
    });
  }

  const profile = buildUserBootstrapDocument(user) as Record<string, unknown>;
  await setDoc(reference, {
    ...profile,
    lastActiveAt: serverTimestamp(),
    lastActiveSource: 'profile_create',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });

  return Object.freeze({
    profile: normalizeUserDocumentForRead(uid, profile) as Record<string, unknown> | null,
    wasCreated: true,
  });
}
