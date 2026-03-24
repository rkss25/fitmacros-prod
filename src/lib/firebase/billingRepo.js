import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from './client';

function normalizeEntitlementSnapshot(snapshot) {
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() || {};

  return {
    active: Boolean(data.active),
    plan: data.plan || null,
    status: data.status || null,
    entitlements:
      data.entitlements && typeof data.entitlements === 'object'
        ? data.entitlements
        : {},
    source: data.source || 'backend',
    updatedAt: data.updatedAt || null,
    lastSyncedAt: data.lastSyncedAt || data.updatedAt || null,
  };
}

export async function getPremiumEntitlement(uid) {
  if (!uid) {
    return null;
  }

  const entitlementRef = doc(db, 'users', uid, 'entitlements', 'premium');
  const snapshot = await getDoc(entitlementRef);
  return normalizeEntitlementSnapshot(snapshot);
}

export function observePremiumEntitlement(uid, onValue, onError) {
  if (!uid) {
    return () => {};
  }

  const entitlementRef = doc(db, 'users', uid, 'entitlements', 'premium');

  return onSnapshot(
    entitlementRef,
    (snapshot) => {
      if (typeof onValue === 'function') {
        onValue(normalizeEntitlementSnapshot(snapshot));
      }
    },
    (error) => {
      if (typeof onError === 'function') {
        onError(error);
      }
    }
  );
}
