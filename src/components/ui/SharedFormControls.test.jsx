import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CheckboxEntryControl,
  FileEntryControl,
  HoneypotInputControl,
  NumberEntryControl,
  TextareaEntryControl,
  TextEntryControl,
} from './SharedFormControls';

describe('SharedFormControls', () => {
  afterEach(() => {
    cleanup();
  });
  it('applies shared text limits and accessibility metadata', () => {
    const onChange = vi.fn();
    render(
      <TextEntryControl
        id="food-name"
        value=""
        limitKey="foodName"
        helperId="food-name-helper"
        errorId="food-name-error"
        invalid
        onChange={onChange}
      />
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('maxLength', '100');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'food-name-helper food-name-error');

    fireEvent.change(input, { target: { name: 'foodName', value: 'x'.repeat(120) } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ name: 'foodName', value: 'x'.repeat(100) }) }));
  });

  it('preserves input and textarea names when emitting bounded change events', () => {
    const onTextChange = vi.fn();
    const onTextareaChange = vi.fn();
    render(
      <>
        <TextEntryControl name="contactName" value="" onChange={onTextChange} />
        <TextareaEntryControl name="message" value="" onChange={onTextareaChange} />
      </>
    );

    const [input, textarea] = screen.getAllByRole('textbox');
    fireEvent.change(input, { target: { value: 'Alias' } });
    fireEvent.change(textarea, { target: { value: 'Hello fitmacros' } });

    expect(onTextChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ name: 'contactName', value: 'Alias' }) }));
    expect(onTextareaChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ name: 'message', value: 'Hello fitmacros' }) }));
  });

  it('supports the onboarding-sized text input variant without changing shared defaults', () => {
    render(<TextEntryControl id="onboarding-name" value="rkss25" variant="onboarding" />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('fm-text-entry-control');
    expect(input).toHaveClass('fm-text-entry-control--onboarding');
  });



  it('keeps the onboarding typography override above the iOS zoom guard', () => {
    const globalsCss = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf8');
    expect(globalsCss).toContain('.fm-text-entry-control.fm-text-entry-control--onboarding');
    expect(globalsCss).toContain('font-size: var(--app-type-onboarding-input-size) !important;');
    expect(globalsCss).toContain('line-height: var(--app-type-onboarding-input-line-height) !important;');
  });

  it('applies numeric bounds and mobile keyboard intent', () => {
    const onChange = vi.fn();
    render(<NumberEntryControl id="calories" value="" limitKey="mealCalories" onChange={onChange} />);

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '5000');
    expect(input).toHaveAttribute('step', '1');
    expect(input).toHaveAttribute('inputMode', 'decimal');

    fireEvent.change(input, { target: { value: '99999' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ value: '5000' }) }));
  });

  it('keeps textarea, checkbox, file, and honeypot controls on the shared contract', () => {
    const onCheckboxChange = vi.fn();
    const onFileChange = vi.fn();
    const onHoneypotChange = vi.fn();
    render(
      <>
        <TextareaEntryControl id="message" value="" helperId="message-help" />
        <CheckboxEntryControl id="terms" checked={false} onChange={onCheckboxChange} ariaLabel="Accept terms" />
        <FileEntryControl id="attachment" onChange={onFileChange} ariaLabel="Add attachment" />
        <HoneypotInputControl value="" onChange={onHoneypotChange} />
      </>
    );

    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'message-help');
    expect(screen.getByLabelText('Accept terms')).toHaveAttribute('type', 'checkbox');
    expect(screen.getByLabelText('Add attachment')).toHaveAttribute('type', 'file');
    expect(document.querySelector('input[name="honeypot"]')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('input[name="honeypot"]')).toHaveAttribute('tabIndex', '-1');
  });
});
