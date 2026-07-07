import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { appIcons } from './appIcons';

import IconButton from './IconButton';

const originalMatchMedia = window.matchMedia;


function installTouchMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === '(hover: none), (pointer: coarse)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function installDesktopHoverMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === '(hover: hover) and (pointer: fine)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('IconButton', () => {
  beforeEach(() => {
    installDesktopHoverMatchMedia();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('uses a background surface and no highlight by default', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Delete entry"
      />
    );

    const button = screen.getByRole('button', { name: /delete entry/i });
    expect(button).toHaveAttribute('data-surface', 'always');
    expect(button).toHaveAttribute('data-highlight', 'none');
    expect(button).toHaveAttribute('data-highlighted', 'false');
    expect(button).toHaveAttribute('data-highlight-surface', 'none');
    expect(button).not.toHaveAttribute('data-tone');
    expect(button).not.toHaveAttribute('data-show-border');
  });


  it('starts compact icon tap feedback on pointer down for immediate reaction', async () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Immediate action"
      />
    );

    const button = screen.getByRole('button', { name: /immediate action/i });
    expect(button).toHaveAttribute('data-tap-feedback-active', 'false');

    fireEvent.pointerDown(button, { button: 0 });

    await waitFor(() => {
      expect(button).toHaveAttribute('data-tap-feedback-active', 'true');
    });
  });

  it('keeps noPressEffect icon triggers physically stable on pointer down', async () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        noPressEffect
        title="Stable menu trigger"
      />
    );

    const button = screen.getByRole('button', { name: /stable menu trigger/i });
    fireEvent.pointerDown(button, { button: 0 });

    await waitFor(() => {
      expect(button).toHaveAttribute('data-tap-feedback-active', 'false');
      expect(button).toHaveAttribute('data-pressed', 'false');
    });
  });

  it('allows a persistent surface without reintroducing a border prop', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Pinned action"
        surface="always"
      />
    );

    const button = screen.getByRole('button', { name: /pinned action/i });
    expect(button).toHaveAttribute('data-surface', 'always');
    expect(button).not.toHaveAttribute('data-tone');
    expect(button).not.toHaveAttribute('data-show-border');
  });


  it('keeps active icons on the same shared icon box without connected-menu size overrides', () => {
    const source = readFileSync('src/components/ui/IconButton.module.css', 'utf8');

    expect(source).not.toContain('--icon-button-connected-active-icon-scale');
    expect(source).not.toContain('--icon-button-active-icon-scale: 0.9');
    expect(source).not.toContain(".button[data-connected-menu-trigger='true'][data-connected-menu-open='true'] .activeIconWrap");
    expect(source).toContain(".button[data-active-icon='true'][data-active='true'] .activeIconWrap");
    expect(source).toContain('transition:');
    expect(source).toContain('rotate(-90deg)');
    expect(source).toContain('rotate(90deg)');
    expect(source).toContain('--icon-button-active-icon-scale');
  });


  it('keeps primary IconButton hover, pressed, and connected-open states on the shared accent button tokens', () => {
    const source = readFileSync('src/components/ui/IconButton.module.css', 'utf8');

    expect(source).toContain('--icon-button-primary-hover-background: var(--icon-button-hover-background, var(--primary-button-background-hover');
    expect(source).toContain('--icon-button-primary-pressed-background: var(--icon-button-pressed-background, var(--primary-button-background-pressed');
    expect(source).toContain(".button[data-connected-menu-trigger='true'][data-connected-menu-open='true'][data-connected-menu-active-variant='primary']");
    expect(source).toContain('background: var(--primary-button-background);');
    expect(source).toContain('color: var(--primary-button-foreground);');
  });

  it('supports an accent highlighter on hover separately from the surface', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Hover highlighted action"
        surface="always"
        highlight="hover"
      />
    );

    const button = screen.getByRole('button', { name: /hover highlighted action/i });
    expect(button).toHaveAttribute('data-surface', 'always');
    expect(button).toHaveAttribute('data-highlight', 'hover');
    expect(button).toHaveAttribute('data-highlighted', 'false');

    fireEvent.mouseEnter(button);

    expect(button).toHaveAttribute('data-interactive', 'true');
    expect(button).toHaveAttribute('data-highlighted', 'true');
  });

  it('supports an opt-in active accent highlighter for selected states', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Selected action"
        surface="hover"
        highlight="active"
        highlighted
      />
    );

    const button = screen.getByRole('button', { name: /selected action/i });
    expect(button).toHaveAttribute('data-surface', 'hover');
    expect(button).toHaveAttribute('data-highlight', 'active');
    expect(button).toHaveAttribute('data-highlighted', 'true');
    expect(button).not.toHaveAttribute('data-tone');
  });

  it('supports disabled result feedback without fading the completed action', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        disabled
        title="Completed action"
        surface="always"
        highlight="always"
        highlightSurface="accent"
        allowDisabledHighlight
        preserveDisabledVisual
      />
    );

    const button = screen.getByRole('button', { name: /completed action/i });
    expect(button).toHaveAttribute('data-highlighted', 'true');
    expect(button).toHaveAttribute('data-highlight-surface', 'accent');
    expect(button).toHaveAttribute('data-allow-disabled-highlight', 'true');
    expect(button).toHaveAttribute('data-preserve-disabled-visual', 'true');
  });

  it('tracks hover interaction without changing the configured surface mode', () => {
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Hover action"
        surface="none"
      />
    );

    const button = screen.getByRole('button', { name: /hover action/i });
    fireEvent.mouseEnter(button);

    expect(button).toHaveAttribute('data-interactive', 'true');
    expect(button).toHaveAttribute('data-surface', 'none');
  });

  it('does not retain hover highlight on coarse touch pointers', () => {
    installTouchMatchMedia();
    render(
      <IconButton
        icon={appIcons.actions.delete}
        onClick={vi.fn()}
        title="Touch action"
        surface="always"
        highlight="hover"
      />
    );

    const button = screen.getByRole('button', { name: /touch action/i });
    fireEvent.mouseEnter(button);
    fireEvent.pointerDown(button);
    fireEvent.pointerUp(button);

    expect(button).toHaveAttribute('data-interactive', 'false');
    expect(button).toHaveAttribute('data-highlighted', 'false');
  });



  it('keeps noPressEffect from running tap-scale feedback', () => {
    const source = readFileSync('src/components/ui/IconButton.jsx', 'utf8');

    expect(source).toContain('disabled: disabled || noPressEffect');
    expect(source).toContain('if (!noPressEffect && !disabled && isPrimaryPointerPress(event))');
    expect(source).toContain('if (!noPressEffect && !disabled && !event.repeat && isKeyboardPress(event))');
    expect(source).toContain('const showPressedState = !disabled && !noPressEffect && pressed;');
  });

  it('keeps IconButton variants simplified with background surfaces and no accent interaction border', () => {
    const source = readFileSync('src/components/ui/IconButton.module.css', 'utf8');

    expect(source).not.toContain(".button[data-variant='plain'][data-active='true']");
    expect(source).toContain("background: var(--icon-button-surface-background-resolved);");
    expect(source).toContain(".button[data-variant='plain'][data-interactive='true'][data-surface='hover']");
    expect(source).toContain("border-color: transparent;");
    expect(source).not.toContain("color-mix(in srgb, var(--icon-button-interaction-border)");
    expect(source).not.toContain("color: var(--icon-button-highlight-color);");
  });

});
