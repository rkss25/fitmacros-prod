import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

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

  it('supports the attachment setter used by contact and feedback forms', () => {
    const onAttachmentsChange = vi.fn();
    const file = new File(['demo'], 'demo.txt', { type: 'text/plain' });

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

    expect(onAttachmentsChange).toHaveBeenCalledWith([file]);
  });
});
