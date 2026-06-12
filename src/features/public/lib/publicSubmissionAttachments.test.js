import {
  buildPublicSubmissionAttachmentDrafts,
  getPublicSubmissionAttachmentHelpText,
  MAX_PUBLIC_SUBMISSION_ATTACHMENTS,
  MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES,
  preparePublicSubmissionAttachmentDrafts,
  serializePublicSubmissionAttachments,
} from './publicSubmissionAttachments';

describe('publicSubmissionAttachments', () => {
  it('accepts supported attachments within configured limits', () => {
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0x00])], 'note.jpg', { type: 'image/jpeg' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.error).toBe('');
    expect(result.attachments).toHaveLength(1);
    expect(result.attachments[0].name).toBe('note.jpg');
    expect(getPublicSubmissionAttachmentHelpText()).toContain(String(MAX_PUBLIC_SUBMISSION_ATTACHMENTS));
  });

  it('rejects unsupported file types', () => {
    const file = new File(['hello'], 'script.exe', { type: 'application/x-msdownload' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.attachments).toHaveLength(0);
    expect(result.error).toContain('not supported');
  });

  it('rejects files over the per-file size limit', () => {
    const file = new File([new Uint8Array(MAX_PUBLIC_SUBMISSION_ATTACHMENT_BYTES + 1)], 'big.pdf', { type: 'application/pdf' });

    const result = buildPublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.attachments).toHaveLength(0);
    expect(result.error).toContain('larger than');
  });

  it('prepares selected png attachments immediately so submit does not depend on stale file handles', async () => {
    const file = new File([new Uint8Array([137, 80, 78, 71])], 'screenshot.png', { type: 'image/png' });

    const result = await preparePublicSubmissionAttachmentDrafts({ files: [file] });

    expect(result.error).toBe('');
    expect(result.attachments).toEqual([
      expect.objectContaining({
        name: 'screenshot.png',
        filename: 'screenshot.png',
        type: 'image/png',
        contentType: 'image/png',
        size: 4,
        contentBase64: 'iVBORw==',
      }),
    ]);
    expect(result.attachments[0].file).toBeUndefined();
  });

  it('serializes prepared attachments without requiring the original file object', async () => {
    const payload = await serializePublicSubmissionAttachments([
      {
        name: 'screenshot.png',
        filename: 'screenshot.png',
        type: 'image/png',
        contentType: 'image/png',
        size: 4,
        contentBase64: 'iVBORw==',
      },
    ]);

    expect(payload).toEqual([
      expect.objectContaining({
        filename: 'screenshot.png',
        contentType: 'image/png',
        size: 4,
        contentBase64: 'iVBORw==',
      }),
    ]);
  });

  it('serializes legacy file-backed attachments into base64 submission payloads', async () => {
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xdb])], 'photo.jpg', { type: 'image/jpeg' });
    const draft = buildPublicSubmissionAttachmentDrafts({ files: [file] }).attachments;

    const payload = await serializePublicSubmissionAttachments(draft);

    expect(payload).toEqual([
      expect.objectContaining({
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
        size: 4,
      }),
    ]);
    expect(payload[0].contentBase64).toBe('/9j/2w==');
  });
});
