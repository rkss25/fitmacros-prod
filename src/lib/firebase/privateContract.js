export const USER_PRIVATE_DOC_IDS = Object.freeze({
  BILLING_PROFILE: 'billing_profile',
  SUBSCRIPTION_STATE: 'subscription_state',
  USAGE_COUNTERS: 'usage_counters',
  MIGRATION_STATE: 'migration_state',
});

export const USER_PRIVATE_DOC_ID_LIST = Object.freeze(
  Object.values(USER_PRIVATE_DOC_IDS)
);

export function getUserPrivateDocPath(uid, documentId) {
  const safeUid = String(uid || '').trim();
  const safeDocumentId = String(documentId || '').trim();

  if (!safeUid) {
    throw new Error(
      'A valid uid is required to build a private document path.'
    );
  }

  if (!safeDocumentId) {
    throw new Error(
      'A valid private document id is required to build a private document path.'
    );
  }

  return `users/${safeUid}/private/${safeDocumentId}`;
}

export function getReservedUserPrivateDocPaths(uid) {
  return USER_PRIVATE_DOC_ID_LIST.map((documentId) =>
    getUserPrivateDocPath(uid, documentId)
  );
}

// FILE: /src/lib/firebase/privateContract.js
