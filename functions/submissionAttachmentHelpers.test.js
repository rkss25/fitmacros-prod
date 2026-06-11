const test = require('node:test');
const assert = require('node:assert/strict');

const {
  MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
  sanitizeAttachmentFilename,
  normalizeSubmittedAttachments,
  buildAttachmentSummaryLines,
} = require('./submissionAttachmentHelpers');

test('sanitizeAttachmentFilename strips path traversal and unsupported characters', () => {
  assert.equal(
    sanitizeAttachmentFilename('../support/debug?.txt'),
    'debug_.txt'
  );
});

test('normalizeSubmittedAttachments accepts supported base64 attachments', () => {
  const result = normalizeSubmittedAttachments([
    {
      filename: 'debug.txt',
      contentType: 'text/plain',
      size: 11,
      contentBase64: 'aGVsbG8gd29ybGQ=',
    },
  ]);

  assert.deepEqual(result, {
    value: [
      {
        filename: 'debug.txt',
        content: 'aGVsbG8gd29ybGQ=',
        size: 11,
      },
    ],
  });
});


test('normalizeSubmittedAttachments accepts a real PNG signature', () => {
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const result = normalizeSubmittedAttachments([
    {
      filename: 'screenshot.png',
      contentType: 'image/png',
      size: pngBytes.length,
      contentBase64: pngBytes.toString('base64'),
    },
  ]);

  assert.equal(result.value[0].filename, 'screenshot.png');
});

test('normalizeSubmittedAttachments rejects renamed binary attachments', () => {
  const result = normalizeSubmittedAttachments([
    {
      filename: 'screenshot.png',
      contentType: 'image/png',
      size: 11,
      contentBase64: 'aGVsbG8gd29ybGQ=',
    },
  ]);

  assert.equal(result.error, 'screenshot.png does not match the selected file type.');
});

test('normalizeSubmittedAttachments rejects unsupported file types', () => {
  const result = normalizeSubmittedAttachments([
    {
      filename: 'payload.exe',
      contentType: 'application/x-msdownload',
      size: 3,
      contentBase64: 'YWJj',
    },
  ]);

  assert.equal(result.error, 'payload.exe is not supported. Please attach PNG, JPG, WEBP, PDF, or TXT files only.');
});

test('normalizeSubmittedAttachments rejects forged size declarations', () => {
  const result = normalizeSubmittedAttachments([
    {
      filename: 'debug.txt',
      contentType: 'text/plain',
      size: 10,
      contentBase64: 'aGVsbG8gd29ybGQ=',
    },
  ]);

  assert.equal(result.error, 'debug.txt could not be verified.');
});

test('normalizeSubmittedAttachments rejects too many attachments', () => {
  const attachments = Array.from({ length: MAX_PUBLIC_SUBMISSION_ATTACHMENTS + 1 }, (_, index) => ({
    filename: `debug-${index}.txt`,
    contentType: 'text/plain',
    size: 1,
    contentBase64: 'YQ==',
  }));

  const result = normalizeSubmittedAttachments(attachments);

  assert.equal(result.error, `You can attach up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files per message.`);
});

test('buildAttachmentSummaryLines describes attached filenames', () => {
  assert.deepEqual(buildAttachmentSummaryLines([
    { filename: 'debug.txt', size: 11 },
    { filename: 'report.pdf', size: 21 },
  ]), [
    'Attachments (2):',
    '- debug.txt (11 bytes)',
    '- report.pdf (21 bytes)',
  ]);
});
