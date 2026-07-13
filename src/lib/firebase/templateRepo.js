import {
  collection,
  getDocs,
  orderBy,
  query,
  limit,
} from 'firebase/firestore/lite';
import { sanitizeTemplateForWrite } from '../../domain/templates';
import { readWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { assertNoProtectedUserFields } from './securityContract';
import { unwrapFirebaseReadResult } from './operationResultHelpers';
import { normalizeTemplateDocumentForRead } from './schemaCompatibility';
import { auth, db, appRuntimeConfig } from './client';

export const MAX_TEMPLATE_LIBRARY_SIZE = 250;

export async function listTemplates(uid) {
  const result = await readWithFirebaseSession({
    operationName: 'list_templates',
    uid,
    dedupeKeyParts: [uid],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: [],
    maxRetries: 2,
    run: async () => {
      const ref = collection(db, 'users', uid, 'templates');
      const q = query(ref, orderBy('createdAt', 'desc'), limit(MAX_TEMPLATE_LIBRARY_SIZE));
      const snap = await getDocs(q);

      return snap.docs
        .map((d) =>
          normalizeTemplateDocumentForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);
    },
  });

  return unwrapFirebaseReadResult(result, []);
}

function normalizeCreateActionId(value) {
  const normalized = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);

  if (normalized) {
    return normalized;
  }

  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `template-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function buildTemplateCreateDocumentId(clientActionId) {
  return `fm_template_${normalizeCreateActionId(clientActionId)}`.slice(0, 140);
}

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

async function postTemplateMutation(functionName, body = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    const error = new Error('Sign in to continue.');
    error.code = 'template_auth_required';
    throw error;
  }

  const response = await fetch(getFunctionsHttpUrl(functionName), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await user.getIdToken()}`,
    },
    body: JSON.stringify(body || {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.ok === false) {
    const error = new Error(payload?.error || 'Unable to update saved meals right now.');
    error.code = payload?.code || 'template_mutation_failed';
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function createTemplate(uid, templateInput, options = {}) {
  assertNoProtectedUserFields(templateInput, 'Template save');

  if (!uid) {
    throw new Error('Template save requires a signed-in user.');
  }

  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const clientActionId = normalizeCreateActionId(
    options?.clientActionId || options?.idempotencyKey
  );
  const fallbackTemplateId = buildTemplateCreateDocumentId(clientActionId);
  const payload = await postTemplateMutation('createTemplate', {
    templateInput: safeTemplate,
    clientActionId,
  });

  return normalizeTemplateDocumentForRead(payload?.template) || normalizeTemplateDocumentForRead({
    id: fallbackTemplateId,
    ...safeTemplate,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

export async function updateTemplate(uid, templateId, templateInput) {
  assertNoProtectedUserFields(templateInput, 'Template update');

  if (!uid || !templateId) {
    throw new Error('Template update requires a user and template id.');
  }

  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const payload = await postTemplateMutation('updateTemplate', {
    templateId,
    templateInput: safeTemplate,
  });

  return normalizeTemplateDocumentForRead(payload?.template) || normalizeTemplateDocumentForRead({
    id: templateId,
    ...safeTemplate,
    updatedAt: new Date(),
  });
}

export async function deleteTemplate(uid, templateId) {
  if (!uid || !templateId) {
    throw new Error('Template delete requires a user and template id.');
  }

  const payload = await postTemplateMutation('deleteTemplate', { templateId });
  return payload?.templateId || templateId;
}

export const templateRepoInternals = {
  buildTemplateCreateDocumentId,
  getFunctionsHttpUrl,
  normalizeCreateActionId,
  postTemplateMutation,
};
