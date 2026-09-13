import {
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
} from '@react-native-firebase/firestore';

import { sanitizeTemplateForWrite } from '../../domain/templates';
import { assertNoProtectedUserFields } from './securityContract';
import { normalizeTemplateDocumentForRead } from './schemaCompatibility';
import { postNativeAuthenticatedFunction } from './nativeHttp.native';

export const MAX_TEMPLATE_LIBRARY_SIZE = 250;

export async function listTemplates(uid: string) {
  if (!uid) return [];
  const ref = collection(getFirestore(), 'users', uid, 'templates');
  const snap = await getDocs(query(ref, orderBy('createdAt', 'desc'), limit(MAX_TEMPLATE_LIBRARY_SIZE)));
  return snap.docs
    .map((d) => normalizeTemplateDocumentForRead({ id: d.id, ...d.data() }))
    .filter(Boolean);
}

function normalizeCreateActionId(value: unknown) {
  const normalized = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  return normalized || `template-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildTemplateCreateDocumentId(clientActionId: unknown) {
  return `fm_template_${normalizeCreateActionId(clientActionId)}`.slice(0, 140);
}

export async function createTemplate(uid: string, templateInput: Record<string, unknown>, options: Record<string, unknown> = {}) {
  assertNoProtectedUserFields(templateInput, 'Template save');
  if (!uid) throw new Error('Template save requires a signed-in user.');
  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const clientActionId = normalizeCreateActionId(options?.clientActionId || options?.idempotencyKey);
  const fallbackTemplateId = buildTemplateCreateDocumentId(clientActionId);
  const payload = await postNativeAuthenticatedFunction('createTemplate', { templateInput: safeTemplate, clientActionId });
  return normalizeTemplateDocumentForRead(payload?.template) || normalizeTemplateDocumentForRead({
    id: fallbackTemplateId,
    ...safeTemplate,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

export async function updateTemplate(uid: string, templateId: string, templateInput: Record<string, unknown>) {
  assertNoProtectedUserFields(templateInput, 'Template update');
  if (!uid || !templateId) throw new Error('Template update requires a user and template id.');
  const safeTemplate = sanitizeTemplateForWrite(templateInput);
  const payload = await postNativeAuthenticatedFunction('updateTemplate', { templateId, templateInput: safeTemplate });
  return normalizeTemplateDocumentForRead(payload?.template) || normalizeTemplateDocumentForRead({
    id: templateId,
    ...safeTemplate,
    updatedAt: new Date(),
  });
}

export async function deleteTemplate(uid: string, templateId: string) {
  if (!uid || !templateId) throw new Error('Template delete requires a user and template id.');
  const payload = await postNativeAuthenticatedFunction('deleteTemplate', { templateId });
  return payload?.templateId || templateId;
}
