export const MAX_PUBLIC_SUBMISSION_ATTACHMENTS = 3;
export const MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES = 2 * 1024 * 1024;
export const MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export const PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT = 'image/*,.pdf,.txt,.doc,.docx,.csv,.json,.log,.zip';

const allowedExtensions = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.pdf',
  '.txt',
  '.doc',
  '.docx',
  '.csv',
  '.json',
  '.log',
  '.zip',
]);

const allowedMimeTypes = new Set([
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/csv',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
]);

function getFilenameExtension(filename = '') {
  const value = String(filename || '').trim();
  const index = value.lastIndexOf('.');

  if (index < 0) {
    return '';
  }

  return value.slice(index).toLowerCase();
}

function isAllowedAttachmentType(file) {
  const filename = String(file?.name || '').trim();
  const contentType = String(file?.type || '').trim().toLowerCase();
  const extension = getFilenameExtension(filename);

  if (contentType.startsWith('image/')) {
    return true;
  }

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
  return attachments.reduce((sum, item) => sum + Number(item?.size || 0), 0);
}

export function getPublicSubmissionAttachmentHelpText() {
  return `Up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files • ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)} each • ${formatFileSize(MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES)} total`;
}

export function buildPublicSubmissionAttachmentDrafts({
  currentAttachments = [],
  files = [],
} = {}) {
  const nextFiles = Array.from(files || []);

  if (!nextFiles.length) {
    return { attachments: currentAttachments, error: '' };
  }

  const nextCount = currentAttachments.length + nextFiles.length;

  if (nextCount > MAX_PUBLIC_SUBMISSION_ATTACHMENTS) {
    return {
      attachments: currentAttachments,
      error: `You can attach up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files per message.`,
    };
  }

  const newAttachments = [];

  for (const file of nextFiles) {
    const filename = String(file?.name || '').trim();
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
        error: `${filename} is not a supported file type.`,
      };
    }

    if (!Number.isFinite(size) || size <= 0) {
      return {
        attachments: currentAttachments,
        error: `${filename} appears to be empty or unreadable.`,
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
      type: String(file?.type || '').trim(),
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

export async function serializePublicSubmissionAttachments(attachments = []) {
  if (!attachments.length) {
    return [];
  }

  const totalBytes = getAttachmentTotalBytes(attachments);

  if (totalBytes > MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES) {
    throw new Error(`Attachments cannot exceed ${formatFileSize(MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES)} total.`);
  }

  return Promise.all(attachments.map(async (attachment) => {
    const file = attachment?.file;

    if (!file || typeof file.arrayBuffer !== 'function') {
      throw new Error('One of the selected attachments can no longer be read. Please remove it and try again.');
    }

    if (!isAllowedAttachmentType(file)) {
      throw new Error(`${attachment?.name || 'Attachment'} is not a supported file type.`);
    }

    if (Number(file.size || 0) > MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES) {
      throw new Error(`${attachment?.name || 'Attachment'} is larger than ${formatFileSize(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES)}.`);
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    return {
      filename: String(attachment?.name || file.name || 'attachment').trim(),
      contentType: String(attachment?.type || file.type || '').trim(),
      size: bytes.byteLength,
      contentBase64: bytesToBase64(bytes),
    };
  }));
}
