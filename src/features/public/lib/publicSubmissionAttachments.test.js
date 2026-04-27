import {
  buildPublicSubmissionAttachmentDrafts,
  getPublicSubmissionAttachmentHelpText,
  MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
  MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES,
  serializePublicSubmissionAttachments,
} from './publicSubmissionAttachments';

describe('publicSubmissionAttachments', () => {
  it('accepts supported attachments within configured limits', () => {
    const file = new File(['hello'], 'note.txt', { type: 'text/plain' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.error).toBe('');
    expect(result.attachments).toHaveLength(1);
    expect(result.attachments[0].name).toBe('note.txt');
    expect(getPublicSubmissionAttachmentHelpText()).toContain(String(MAX_PUBLIC_SUBMISSION_ATTACHMENTS));
  });

  it('rejects unsupported file types', () => {
    const file = new File(['hello'], 'script.exe', { type: 'application/x-msdownload' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.attachments).toHaveLength(0);
    expect(result.error).toContain('not a supported file type');
  });

  it('rejects files over the per-file size limit', () => {
    const file = new File([new Uint8Array(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES + 1)], 'big.txt', { type: 'text/plain' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.attachments).toHaveLength(0);
    expect(result.error).toContain('larger than');
  });

  it('serializes attachments into base64 submission payloads', async () => {
    const file = new File(['hello world'], 'debug.log', { type: 'text/plain' });
    const draft = buildPublicSubmissionAttachmentDrafts({ files: [file] }).attachments;

    const payload = await serializePublicSubmissionAttachments(draft);

    expect(payload).toEqual([
      expect.objectContaining({
        filename: 'debug.log',
        contentType: 'text/plain',
        size: 11,
      }),
    ]);
    expect(payload[0].contentBase64).toBe('aGVsbG8gd29ybGQ=');
  });
});
