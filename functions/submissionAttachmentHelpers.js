const path = require('node:path');

const MAX_PUBLIC_SUBMISSION_ATTACHMENTS = 3;
const MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const MAX_PUBLIC_SUBMISSION_TOTAL_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const MAX_PUBLIC_SUBMISSION_JSON_BYTES = 14 * 1024 * 1024;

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


function hasMagicPrefix(buffer, bytes = []) {
  if (!Buffer.isBuffer(buffer) || buffer.length < bytes.length) {
    return false;
  }

  return bytes.every((byte, index) => buffer[index] === byte);
}

function isLikelyPlainText(buffer) {
  if (!Buffer.isBuffer(buffer)) {
    return false;
  }

  if (buffer.includes(0)) {
    return false;
  }

  const text = buffer.toString('utf8');
  const roundTrip = Buffer.from(text, 'utf8');

  if (!roundTrip.equals(buffer)) {
    return false;
  }

  return Array.from(buffer).every((byte) => {
    if (byte === 9 || byte === 10 || byte === 13) return true;
    return byte >= 32;
  });
}

function validateAttachmentSignature({ filename = '', contentType = '', buffer } = {}) {
  const extension = getFilenameExtension(filename);
  const type = String(contentType || '').trim().toLowerCase();
  const expected = type || extension;

  if (type === 'image/png' || extension === '.png') {
    return hasMagicPrefix(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }

  if (type === 'image/jpeg' || extension === '.jpg' || extension === '.jpeg') {
    return hasMagicPrefix(buffer, [0xff, 0xd8, 0xff]);
  }

  if (type === 'image/webp' || extension === '.webp') {
    return buffer.length >= 12 &&
      buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
      buffer.slice(8, 12).toString('ascii') === 'WEBP';
  }

  if (type === 'application/pdf' || extension === '.pdf') {
    return buffer.slice(0, 5).toString('ascii') === '%PDF-';
  }

  if (type === 'text/plain' || extension === '.txt') {
    return isLikelyPlainText(buffer);
  }

  return Boolean(expected);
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
      return { error: `${filename} is not supported. Please attach PNG, JPG, WEBP, PDF, or TXT files only.` };
    }

    const buffer = decodeBase64Attachment(contentBase64);

    if (!buffer) {
      return { error: `${filename} could not be decoded.` };
    }

    if (declaredSize && declaredSize !== buffer.length) {
      return { error: `${filename} could not be verified.` };
    }

    if (!validateAttachmentSignature({ filename, contentType, buffer })) {
      return { error: `${filename} does not match the selected file type.` };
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
  validateAttachmentSignature,
  normalizeSubmittedAttachments,
  buildAttachmentSummaryLines,
};
