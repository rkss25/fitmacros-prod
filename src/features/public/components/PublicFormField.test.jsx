import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import PublicFormField from './PublicFormField';

describe('PublicFormField', () => {
  it('renders select and textarea variants from the as prop', () => {
    render(
      <>
        <PublicFormField
          label="Topic"
          name="topic"
          as="select"
          value="billing"
          onChange={vi.fn()}
          options={[{ value: 'billing', label: 'Billing' }]}
        />
        <PublicFormField
          label="Message"
          name="message"
          as="textarea"
          value="Hello"
          onChange={vi.fn()}
        />
      </>
    );

    expect(screen.getByLabelText('Topic').tagName).toBe('SELECT');
    expect(screen.getByLabelText('Message').tagName).toBe('TEXTAREA');
  });

  it('renders readable select labels from shared string option arrays', () => {
    render(
      <PublicFormField
        label="Topic"
        name="topic"
        as="select"
        value=""
        onChange={vi.fn()}
        options={["Billing / Account", "General Inquiry"]}
        placeholder="Choose a topic"
        required
      />
    );

    expect(screen.getByRole('option', { name: 'Choose a topic' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Billing / Account' })).toHaveValue('Billing / Account');
    expect(screen.getByRole('option', { name: 'General Inquiry' })).toHaveValue('General Inquiry');
  });

  it('prepares attachment drafts used by contact and feedback forms', async () => {
    const onAttachmentsChange = vi.fn();
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xdb])], 'demo.jpg', { type: 'image/jpeg' });

    render(
      <PublicFormField
        label="Message"
        name="message"
        as="textarea"
        value="Hello"
        onChange={vi.fn()}
        allowAttachments
        onAttachmentsChange={onAttachmentsChange}
      />
    );

    fireEvent.change(screen.getByLabelText('Add attachment'), {
      target: { files: [file] },
    });

    await waitFor(() => {
      expect(onAttachmentsChange).toHaveBeenCalledWith([expect.objectContaining({
        name: 'demo.jpg',
        filename: 'demo.jpg',
        type: 'image/jpeg',
        contentBase64: expect.any(String),
      })]);
    });
  });

  it('surfaces unsupported attachment errors before submission', async () => {
    const onAttachmentsChange = vi.fn();
    const onAttachmentErrorChange = vi.fn();
    const file = new File(['demo'], 'debug.md', { type: 'text/markdown' });

    render(
      <PublicFormField
        label="Message"
        name="message"
        as="textarea"
        value="Hello"
        onChange={vi.fn()}
        allowAttachments
        attachments={[]}
        onAttachmentsChange={onAttachmentsChange}
        onAttachmentErrorChange={onAttachmentErrorChange}
      />
    );

    fireEvent.change(screen.getByLabelText('Add attachment'), {
      target: { files: [file] },
    });

    await waitFor(() => {
      expect(onAttachmentsChange).toHaveBeenCalledWith([]);
      expect(onAttachmentErrorChange).toHaveBeenCalledWith(expect.stringContaining('not supported'));
    });
  });
});
