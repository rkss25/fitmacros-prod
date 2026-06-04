import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore/lite';
import { sanitizeTemplateForWrite } from '../../domain/templates';
import { runResilientWrite } from '../network/resilientFirestore';
import { runResilientRead } from '../network/resilientReads';
import { criticalReadPolicies } from '../network/readPolicy';
import {
  assertNoProtectedUserFields,
  buildTemplateDocumentPayload,
} from './securityContract';
import { normalizeTemplateDocumentForRead } from './schemaCompatibility';
import { db } from './client';

export async function listTemplates(uid) {
  return runResilientRead({
    operationName: 'list_templates',
    dedupeKeyParts: [uid],
    fallbackMessage: 'Unable to load your meal library right now.',
    ...criticalReadPolicies.listTemplates,
    action: async () => {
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
}

export async function createTemplate(uid, templateInput) {
  assertNoProtectedUserFields(templateInput, 'Template save');

  const ref = collection(db, 'users', uid, 'templates');
  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const now = new Date();

  const payload = {
    ...buildTemplateDocumentPayload(safeTemplate),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const newRef = await runResilientWrite({
    operationName: 'create_template',
    dedupeKeyParts: [uid, safeTemplate],
    action: () => addDoc(ref, payload),
  });

  return normalizeTemplateDocumentForRead({
    id: newRef.id,
    ...buildTemplateDocumentPayload(safeTemplate),
    createdAt: now,
    updatedAt: now,
  });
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
    const existingSnapshot = await runResilientRead({
      operationName: 'get_template_before_update',
      dedupeKeyParts: [uid, templateId],
      fallbackMessage: 'Unable to load the saved meal for editing right now.',
      ...criticalReadPolicies.listTemplates,
      action: async () => getDoc(ref),
    });

    if (!existingSnapshot.exists()) {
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

  await runResilientWrite({
    operationName: 'update_template',
    dedupeKeyParts: [uid, templateId, safeTemplate],
    action: () => updateDoc(ref, patch),
  });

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

  await runResilientWrite({
    operationName: 'delete_template',
    dedupeKeyParts: [uid, templateId],
    action: () => deleteDoc(ref),
  });

  return templateId;
}

// FILE: /src/lib/firebase/templateRepo.js
