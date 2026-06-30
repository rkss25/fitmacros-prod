import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import { sanitizeTemplateForWrite } from '../../domain/templates';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import {
  assertNoProtectedUserFields,
  buildTemplateDocumentPayload,
} from './securityContract';
import { normalizeTemplateDocumentForRead } from './schemaCompatibility';
import { db } from './client';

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
      const q = query(ref, orderBy('createdAt', 'desc'));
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

function getFoodImageStoragePath(template = null) {
  return String(template?.foodImage?.storagePath || '').trim();
}

function shouldHealImageCreateCollision(existingTemplate = null, nextTemplate = null) {
  const nextImagePath = getFoodImageStoragePath(nextTemplate);

  if (!nextImagePath) {
    return false;
  }

  return getFoodImageStoragePath(existingTemplate) !== nextImagePath;
}

export async function createTemplate(uid, templateInput, options = {}) {
  assertNoProtectedUserFields(templateInput, 'Template save');

  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const clientActionId = normalizeCreateActionId(
    options?.clientActionId || options?.idempotencyKey
  );
  const templateId = buildTemplateCreateDocumentId(clientActionId);
  const ref = doc(db, 'users', uid, 'templates', templateId);
  const now = new Date();

  const payload = {
    ...buildTemplateDocumentPayload(safeTemplate),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const optimisticTemplate = normalizeTemplateDocumentForRead({
    id: templateId,
    ...buildTemplateDocumentPayload(safeTemplate),
    createdAt: now,
    updatedAt: now,
  });

  const writeResult = await writeWithFirebaseSession({
    operationName: 'create_template',
    uid,
    dedupeKeyParts: [uid, clientActionId],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `template:create:${uid}:${clientActionId}`,
    requireIdempotencyForRetry: true,
    isAlreadyApplied: (result) => Boolean(result?.alreadyApplied),
    run: async () => {
      const existingSnapshot = await getDoc(ref);

      if (existingSnapshot.exists()) {
        const existingTemplate = normalizeTemplateDocumentForRead({
          id: existingSnapshot.id,
          ...existingSnapshot.data(),
        });

        if (shouldHealImageCreateCollision(existingTemplate, safeTemplate)) {
          const healingPatch = {
            ...buildTemplateDocumentPayload(safeTemplate),
            updatedAt: serverTimestamp(),
          };
          await updateDoc(ref, healingPatch);

          return {
            alreadyApplied: true,
            template: normalizeTemplateDocumentForRead({
              ...existingTemplate,
              ...buildTemplateDocumentPayload(safeTemplate),
              id: existingSnapshot.id,
              createdAt: existingTemplate?.createdAt || now,
              updatedAt: now,
            }) || optimisticTemplate,
          };
        }

        return {
          alreadyApplied: true,
          template: existingTemplate || optimisticTemplate,
        };
      }

      await setDoc(ref, payload);

      return {
        template: optimisticTemplate,
      };
    },
  });
  const writePayload = assertFirebaseWriteSucceeded(
    writeResult,
    'Unable to create the saved meal right now.'
  );

  return writePayload?.template || optimisticTemplate;
}

export async function updateTemplate(
  uid,
  templateId,
  templateInput,
  existingTemplate = null
) {
  assertNoProtectedUserFields(templateInput, 'Template update');

  if (!uid || !templateId) {
    throw new Error('Template update requires a user and template id.');
  }

  const ref = doc(db, 'users', uid, 'templates', templateId);
  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const now = new Date();
  const patch = {
    ...buildTemplateDocumentPayload(safeTemplate),
    updatedAt: serverTimestamp(),
  };

  const resolvedExistingTemplate =
    existingTemplate && existingTemplate.id === templateId
      ? normalizeTemplateDocumentForRead(existingTemplate)
      : null;

  let fallbackExistingTemplate = resolvedExistingTemplate;

  if (!fallbackExistingTemplate) {
    const existingResult = await readWithFirebaseSession({
      operationName: 'get_template_before_update',
      uid,
      dedupeKeyParts: [uid, templateId],
      priority: FIREBASE_READ_PRIORITY.critical,
      staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
      maxRetries: 2,
      missingAsNull: false,
      run: async () => getDoc(ref),
    });
    const existingSnapshot = unwrapFirebaseReadResult(existingResult, null);

    if (!existingSnapshot?.exists?.()) {
      throw new Error('This saved meal no longer exists.');
    }

    fallbackExistingTemplate = normalizeTemplateDocumentForRead({
      id: existingSnapshot.id,
      ...existingSnapshot.data(),
    });
  }

  if (!fallbackExistingTemplate) {
    throw new Error('Unable to read the existing saved meal.');
  }

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'update_template',
    uid,
    dedupeKeyParts: [uid, templateId, safeTemplate],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `template:update:${uid}:${templateId}`,
    run: () => updateDoc(ref, patch),
  }), 'Unable to update the saved meal right now.');

  return normalizeTemplateDocumentForRead({
    ...fallbackExistingTemplate,
    ...buildTemplateDocumentPayload(safeTemplate),
    id: templateId,
    createdAt: fallbackExistingTemplate.createdAt || null,
    updatedAt: now,
  });
}

export async function deleteTemplate(uid, templateId) {
  const ref = doc(db, 'users', uid, 'templates', templateId);

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'delete_template',
    uid,
    dedupeKeyParts: [uid, templateId],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `template:delete:${uid}:${templateId}`,
    run: () => deleteDoc(ref),
  }), 'Unable to delete the saved meal right now.');

  return templateId;
}

// FILE: /src/lib/firebase/templateRepo.js
