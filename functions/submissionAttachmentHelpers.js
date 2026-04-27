const path = require('node:path');

const MAX_PUBLIC_SUBMISSION_ATTACHMENTS = 3;
const MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES = 2 * 1024 * 1024;
const MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const MAX_PUBLIC_SUBMISSION_JSON_BYTES = 8 * 1024 * 1024;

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

function sanitizeAttachmentFilename(filename = '') {
  const baseName = path.basename(String(filename || '').trim());
  return baseName.replace(/[^a-zA-Z0-9._()\- ]+/g, '_').slice(0, 120);
}

function getFilenameExtension(filename = '') {
  const sanitized = sanitizeAttachmentFilename(filename);
  const extension = path.extname(sanitized).toLowerCase();
  return extension;
}

function isAllowedAttachmentType({ filename = '', contentType = '' } = {}) {
  const normalizedType = String(contentType || '').trim().toLowerCase();

  if (normalizedType.startsWith('image/')) {
    return true;
  }

  if (allowedMimeTypes.has(normalizedType)) {
    return true;
  }

  return allowedExtensions.has(getFilenameExtension(filename));
}

function normalizeBase64Content(value = '') {
  return String(value || '').trim().replace(/\s+/g, '');
}

function decodeBase64Attachment(value = '') {
  const normalized = normalizeBase64Content(value);

  if (!normalized) {
    return null;
  }

  if (!/^[A-Za-z0-9+/]+=*$/.test(normalized) || normalized.length % 4 !== 0) {
    return null;
  }

  try {
    const buffer = Buffer.from(normalized, 'base64');

    if (!buffer.length) {
      return null;
    }

    if (buffer.toString('base64') !== normalized) {
      return null;
    }

    return buffer;
  } catch {
    return null;
  }
}

function normalizeSubmittedAttachments(rawAttachments = []) {
  if (rawAttachments === undefined || rawAttachments === null) {
    return { value: [] };
  }

  if (!Array.isArray(rawAttachments)) {
    return { error: 'Attachments must be submitted as a list.' };
  }

  if (rawAttachments.length > MAX_PUBLIC_SUBMISSION_ATTACHMENTS) {
    return { error: `You can attach up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files per message.` };
  }

  const normalized = [];
  let totalBytes = 0;

  for (const item of rawAttachments) {
    const filename = sanitizeAttachmentFilename(item?.filename || item?.name || '');
    const contentType = String(item?.contentType || '').trim().toLowerCase();
    const declaredSize = Number(item?.size || 0);
    const contentBase64 = normalizeBase64Content(item?.contentBase64 || item?.content || '');

    if (!filename) {
      return { error: 'Each attachment needs a filename.' };
    }

    if (!isAllowedAttachmentType({ filename, contentType })) {
      return { error: `${filename} is not a supported file type.` };
    }

    const buffer = decodeBase64Attachment(contentBase64);

    if (!buffer) {
      return { error: `${filename} could not be decoded.` };
    }

    if (declaredSize && declaredSize !== buffer.length) {
      return { error: `${filename} could not be verified.` };
    }

    if (buffer.length > MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES) {
      return { error: `${filename} exceeds the per-file size limit.` };
    }

    totalBytes += buffer.length;

    if (totalBytes > MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES) {
      return { error: 'Attachments exceed the total size limit for a single message.' };
    }

    normalized.push({
      filename,
      content: contentBase64,
      size: buffer.length,
    });
  }

  return { value: normalized };
}

function buildAttachmentSummaryLines(attachments = []) {
  if (!attachments.length) {
    return ['Attachments: None'];
  }

  return [
    `Attachments (${attachments.length}):`,
    ...attachments.map((attachment) => `- ${attachment.filename} (${attachment.size} bytes)`),
  ];
}

module.exports = {
  MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
  MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES,
  MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES,
  MAX_PUBLIC_SUBMISSION_JSON_BYTES,
  sanitizeAttachmentFilename,
  isAllowedAttachmentType,
  normalizeSubmittedAttachments,
  buildAttachmentSummaryLines,
};
