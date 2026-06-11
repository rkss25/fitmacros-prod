export const MAX_PUBLIC_SUBMISSION_ATTACHMENTS = 3;
export const MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export const PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf,.txt,image/jpeg,image/png,image/webp,application/pdf,text/plain';
export const PUBLIC_SUBMISSION_ATTACHMENT_ALLOWED_LABEL = 'PNG, JPG, WEBP, PDF, or TXT';

const allowedExtensions = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
  '.txt',
]);

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
]);

function getFilenameExtension(filename = '') {
  const value = String(filename || '').trim();
  const index = value.lastIndexOf('.');

  if (index < 0) {
    return '';
  }

  return value.slice(index).toLowerCase();
}

function getAttachmentName(attachment = {}) {
  return String(attachment?.name || attachment?.filename || attachment?.file?.name || '').trim();
}

function getAttachmentType(attachment = {}) {
  return String(attachment?.type || attachment?.contentType || attachment?.file?.type || '').trim();
}

function isAllowedAttachmentType(file) {
  const filename = getAttachmentName(file);
  const contentType = getAttachmentType(file).toLowerCase();
  const extension = getFilenameExtension(filename);

  if (allowedMimeTypes.has(contentType)) {
    return true;
  }

  return allowedExtensions.has(extension);
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createAttachmentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getAttachmentTotalBytes(attachments = []) {
  return attachments.reduce((sum, item) => sum + Number(item?.size || item?.file?.size || 0), 0);
}

function unsupportedTypeMessage(filename = 'This file') {
  return `${filename} is not supported. Please attach ${PUBLIC_SUBMISSION_ATTACHMENT_ALLOWED_LABEL} files only.`;
}

export function getPublicSubmissionAttachmentHelpText() {
  return `Supported: ${PUBLIC_SUBMISSION_ATTACHMENT_ALLOWED_LABEL} • Up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files • ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)} each • ${formatFileSize(MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES)} total`;
}

export function buildPublicSubmissionAttachmentDrafts({
  currentAttachments = [],
  files = [],
  maxFiles = MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
} = {}) {
  const nextFiles = Array.from(files || []);

  if (!nextFiles.length) {
    return { attachments: currentAttachments, error: '' };
  }

  const nextCount = currentAttachments.length + nextFiles.length;

  if (nextCount > maxFiles) {
    return {
      attachments: currentAttachments,
      error: `You can attach up to ${maxFiles} files per message.`,
    };
  }

  const newAttachments = [];

  for (const file of nextFiles) {
    const filename = getAttachmentName(file);
    const size = Number(file?.size || 0);

    if (!filename) {
      return {
        attachments: currentAttachments,
        error: 'One of the selected files is missing a filename.',
      };
    }

    if (!isAllowedAttachmentType(file)) {
      return {
        attachments: currentAttachments,
        error: unsupportedTypeMessage(filename),
      };
    }

    if (!Number.isFinite(size) || size <= 0) {
      return {
        attachments: currentAttachments,
        error: `${filename} appears to be empty or unreadable. Please try a different file.`,
      };
    }

    if (size > MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES) {
      return {
        attachments: currentAttachments,
        error: `${filename} is larger than ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)}.`,
      };
    }

    newAttachments.push({
      id: createAttachmentId(),
      file,
      name: filename,
      size,
      type: getAttachmentType(file),
    });
  }

  const combined = [...currentAttachments, ...newAttachments];

  if (getAttachmentTotalBytes(combined) > MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES) {
    return {
      attachments: currentAttachments,
      error: `Attachments cannot exceed ${formatFileSize(MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES)} total.`,
    };
  }

  return { attachments: combined, error: '' };
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function normalizeBase64Content(value = '') {
  return String(value || '').trim().replace(/\s+/g, '');
}

function isPreparedAttachment(attachment = {}) {
  return Boolean(attachment?.contentBase64 || attachment?.content);
}

async function readFileAsBase64Attachment(attachment = {}) {
  const file = attachment?.file;

  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new Error('One of the selected attachments can no longer be read. Please remove it and try again.');
  }

  const filename = getAttachmentName(attachment) || getAttachmentName(file) || 'attachment';
  const contentType = getAttachmentType(attachment) || getAttachmentType(file);

  if (!isAllowedAttachmentType({ name: filename, type: contentType })) {
    throw new Error(unsupportedTypeMessage(filename));
  }

  if (Number(file.size || 0) > MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES) {
    throw new Error(`${filename} is larger than ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)}.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  return {
    id: attachment?.id || createAttachmentId(),
    name: filename,
    filename,
    type: contentType,
    contentType,
    size: bytes.byteLength,
    contentBase64: bytesToBase64(bytes),
  };
}

function normalizePreparedAttachment(attachment = {}) {
  const filename = getAttachmentName(attachment) || 'attachment';
  const contentType = getAttachmentType(attachment);
  const contentBase64 = normalizeBase64Content(attachment?.contentBase64 || attachment?.content || '');
  const size = Number(attachment?.size || 0);

  if (!filename) {
    throw new Error('One of the selected files is missing a filename.');
  }

  if (!isAllowedAttachmentType({ name: filename, type: contentType })) {
    throw new Error(unsupportedTypeMessage(filename));
  }

  if (!contentBase64) {
    throw new Error(`${filename} could not be prepared. Please remove it and try again.`);
  }

  if (!Number.isFinite(size) || size <= 0) {
    throw new Error(`${filename} appears to be empty or unreadable. Please try a different file.`);
  }

  if (size > MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES) {
    throw new Error(`${filename} is larger than ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)}.`);
  }

  return {
    id: attachment?.id || createAttachmentId(),
    name: filename,
    filename,
    type: contentType,
    contentType,
    size,
    contentBase64,
  };
}

export async function preparePublicSubmissionAttachmentDrafts({
  currentAttachments = [],
  files = [],
  maxFiles = MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
} = {}) {
  const result = buildPublicSubmissionAttachmentDrafts({ currentAttachments, files, maxFiles });

  if (result.error) {
    return result;
  }

  try {
    const attachments = await Promise.all(result.attachments.map(async (attachment) => {
      if (isPreparedAttachment(attachment)) {
        return normalizePreparedAttachment(attachment);
      }

      return readFileAsBase64Attachment(attachment);
    }));

    return { attachments, error: '' };
  } catch (error) {
    return {
      attachments: currentAttachments,
      error: String(error?.message || 'One of the selected attachments could not be prepared.'),
    };
  }
}

export async function serializePublicSubmissionAttachments(attachments = []) {
  if (!attachments.length) {
    return [];
  }

  const prepared = await Promise.all(attachments.map(async (attachment) => {
    if (isPreparedAttachment(attachment)) {
      return normalizePreparedAttachment(attachment);
    }

    return readFileAsBase64Attachment(attachment);
  }));

  const totalBytes = getAttachmentTotalBytes(prepared);

  if (totalBytes > MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES) {
    throw new Error(`Attachments cannot exceed ${formatFileSize(MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES)} total.`);
  }

  return prepared.map((attachment) => ({
    filename: attachment.filename,
    contentType: attachment.contentType,
    size: attachment.size,
    contentBase64: attachment.contentBase64,
  }));
}
