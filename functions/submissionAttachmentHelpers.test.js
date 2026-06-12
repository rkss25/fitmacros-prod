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
    sanitizeAttachmentFilename('../support/report?.pdf'),
    'report_.pdf'
  );
});

test('normalizeSubmittedAttachments accepts supported base64 attachments', () => {
  const pdfBytes = Buffer.from('%PDF- demo');
  const result = normalizeSubmittedAttachments([
    {
      filename: 'report.pdf',
      contentType: 'application/pdf',
      size: pdfBytes.length,
      contentBase64: pdfBytes.toString('base64'),
    },
  ]);

  assert.deepEqual(result, {
    value: [
      {
        filename: 'report.pdf',
        content: pdfBytes.toString('base64'),
        size: pdfBytes.length,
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

  assert.equal(result.error, 'payload.exe is not supported. Please attach PDF, JPG, or PNG files only.');
});

test('normalizeSubmittedAttachments rejects forged size declarations', () => {
  const result = normalizeSubmittedAttachments([
    {
      filename: 'report.pdf',
      contentType: 'application/pdf',
      size: 9,
      contentBase64: Buffer.from('%PDF- demo').toString('base64'),
    },
  ]);

  assert.equal(result.error, 'report.pdf could not be verified.');
});

test('normalizeSubmittedAttachments rejects too many attachments', () => {
  const attachments = Array.from({ length: MAX_PUBLIC_SUBMISSION_ATTACHMENTS + 1 }, (_, index) => ({
    filename: `report-${index}.pdf`,
    contentType: 'application/pdf',
    size: 5,
    contentBase64: Buffer.from('%PDF-').toString('base64'),
  }));

  const result = normalizeSubmittedAttachments(attachments);

  assert.equal(result.error, `You can attach up to ${MAX_PUBLIC_SUBMISSION_ATTACHMENTS} files per message.`);
});

test('buildAttachmentSummaryLines describes attached filenames', () => {
  assert.deepEqual(buildAttachmentSummaryLines([
    { filename: 'report.pdf', size: 11 },
    { filename: 'report.pdf', size: 21 },
  ]), [
    'Attachments (2):',
    '- report.pdf (11 bytes)',
    '- report.pdf (21 bytes)',
  ]);
});
