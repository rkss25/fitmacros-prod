import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import RangeQuickFilterBar from './RangeQuickFilterBar';

describe('RangeQuickFilterBar', () => {
  it('keeps premium lock icons on the premium accent instead of inheriting selected text color', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'),
      'utf8'
    );

    expect(css).toContain('.lockedIcon');
    expect(css).toContain('color: var(--premium);');
  });

  it('keeps range options free of physical tap feedback while preserving lock rendering', () => {
    render(
      <RangeQuickFilterBar
        selectedValue="1w"
        onSelect={vi.fn()}
        options={[
          { value: '1w', label: '1W' },
          { value: '1m', label: '1M', locked: true },
        ]}
      />
    );

    const lockedButton = screen.getByRole('button', { name: 'Show 1M' });
    expect(lockedButton).toHaveAttribute('data-no-press', 'true');
    expect(lockedButton.querySelector('[class*="lockedIcon"]')).toBeInTheDocument();
  });
});
