import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

import ActionMenu from './ActionMenu';
import IconButton from './IconButton';

function MenuIcon(props) {
  return <svg aria-hidden="true" {...props} />;
}

const originalRequestAnimationFrame = window.requestAnimationFrame;
const originalCancelAnimationFrame = window.cancelAnimationFrame;
const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 760, configurable: true, writable: true });

  window.requestAnimationFrame = vi.fn((callback) => {
    callback();
    return 1;
  });
  window.cancelAnimationFrame = vi.fn();

  Element.prototype.getBoundingClientRect = function getBoundingClientRect() {
    if (this.getAttribute?.('role') === 'menu') {
      return {
        top: 0,
        right: 196,
        bottom: 190,
        left: 0,
        width: 196,
        height: 190,
        x: 0,
        y: 0,
        toJSON: () => {},
      };
    }

    if (this.tagName === 'SPAN' || this.tagName === 'BUTTON') {
      return {
        top: 650,
        right: 360,
        bottom: 688,
        left: 322,
        width: 38,
        height: 38,
        x: 322,
        y: 650,
        toJSON: () => {},
      };
    }

    return originalGetBoundingClientRect.call(this);
  };
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  document.body.innerHTML = '';
  window.requestAnimationFrame = originalRequestAnimationFrame;
  window.cancelAnimationFrame = originalCancelAnimationFrame;
  Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
});

describe('ActionMenu', () => {
  it('opens as a detached anchored menu with shared trigger active variants', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Template actions"
        items={[
          { key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'edit', label: 'Edit', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'favorite', label: 'Favorite', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'auto-log', label: 'Auto-log', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'delete', label: 'Delete', icon: MenuIcon, onSelect: vi.fn() },
        ]}
      />
    );

    const panel = screen.getByRole('menu', { name: 'Template actions' });

    expect(panel.style.getPropertyValue('--action-menu-top')).toBe('422px');
    expect(panel.style.getPropertyValue('--action-menu-max-height')).toBe('634px');
    expect(panel.style.getPropertyValue('--action-menu-transform-origin')).toBe('177px 220px');
        expect(panel).toHaveAttribute('data-connected-menu', 'true');
    expect(panel).toHaveAttribute('data-connected-menu-variant', 'action');
    expect(panel).toHaveAttribute('data-connected-menu-placement', 'top');
    expect(panel.className).not.toContain('fm-menu-panel-motion');
    expect(panel.className).not.toContain('fm-menu-panel-entering');
    expect(panel.className).not.toContain('fm-menu-panel-connected');

    const trigger = screen.getByRole('button', { name: 'Template actions' });
    expect(trigger).toHaveAttribute('data-connected-menu-trigger', 'true');
    expect(trigger).toHaveAttribute('data-connected-menu-variant', 'action');
    expect(trigger).toHaveAttribute('data-connected-menu-active-variant', 'secondary');
    expect(trigger).toHaveAttribute('data-no-press', 'false');
    expect(trigger).toHaveAttribute('data-connected-menu-open', 'true');
    expect(trigger).toHaveAttribute('data-surface', 'always');
    expect(trigger).toHaveAttribute('data-active-icon', 'true');
  });

  it('keeps connected trigger transitions aligned with IconButton tap transform feedback', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/components/ui/ActionMenu.module.css'),
      'utf8'
    );

    expect(css).toContain(".triggerWrap :global([data-connected-menu-trigger='true'])");
    expect(css).toContain('transform var(--motion-duration-tap-feedback, 320ms)');
  });



  it('flips above when the full menu does not fit below but fits above', () => {
    Element.prototype.getBoundingClientRect = function getBoundingClientRect() {
      if (this.getAttribute?.('role') === 'menu') {
        return {
          top: 0,
          right: 196,
          bottom: 250,
          left: 0,
          width: 196,
          height: 250,
          x: 0,
          y: 0,
          toJSON: () => {},
        };
      }

      if (this.tagName === 'SPAN' || this.tagName === 'BUTTON') {
        return {
          top: 500,
          right: 360,
          bottom: 538,
          left: 322,
          width: 38,
          height: 38,
          x: 322,
          y: 500,
          toJSON: () => {},
        };
      }

      return originalGetBoundingClientRect.call(this);
    };

    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Meal actions"
        items={[
          { key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'edit', label: 'Edit', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'favorite', label: 'Favorite', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'auto-log', label: 'Auto-log', icon: MenuIcon, onSelect: vi.fn() },
          { key: 'delete', label: 'Delete', icon: MenuIcon, onSelect: vi.fn() },
        ]}
      />
    );

    const panel = screen.getByRole('menu', { name: 'Meal actions' });
    expect(panel).toHaveAttribute('data-connected-menu-placement', 'top');
    expect(panel.style.getPropertyValue('--action-menu-top')).toBe('272px');
    expect(panel.style.getPropertyValue('--action-menu-max-height')).toBe('484px');
  });

  it('passes connected trigger props to custom ActionMenu triggers', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Custom actions"
        renderTrigger={({ title, toggle, triggerProps }) => (
          <IconButton
            {...triggerProps}
            icon={MenuIcon}
            onClick={toggle}
            title={title}
            variant="bordered"
          />
        )}
        items={[{ key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Custom actions' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('data-connected-menu-trigger', 'true');
    expect(trigger).toHaveAttribute('data-no-press', 'false');
    expect(trigger).toHaveAttribute('data-connected-menu-open', 'true');
    expect(trigger).toHaveAttribute('data-surface', 'always');
    expect(trigger).toHaveAttribute('data-active-icon', 'true');
  });



  it('supports a primary active icon variant for Quick Add menus', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Quick add"
        menuVariant="primary"
        items={[{ key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Quick add' });
    expect(trigger).toHaveAttribute('data-connected-menu-active-variant', 'primary');
  });



  it('can open filter-style panels without an active X icon or panel transition class', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Filter templates"
        activeIcon={null}
        motion="none"
        items={[{ key: 'breakfast', label: 'Breakfast', onSelect: vi.fn() }]}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Filter templates' });
    const panel = screen.getByRole('menu', { name: 'Filter templates' });

    expect(trigger).toHaveAttribute('data-active-icon', 'false');
    expect(panel.className).not.toContain('fm-menu-panel-entering');
    expect(panel.className).not.toContain('fm-menu-panel-motion');
  });



  it('opens normal action menus without panel motion to avoid placement drift', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Meal actions"
        items={[{ key: 'edit', label: 'Edit', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    const panel = screen.getByRole('menu', { name: 'Meal actions' });
    expect(panel.className).not.toContain('fm-menu-panel-motion');
    expect(panel.className).not.toContain('fm-menu-panel-entering');
  });

  it('keeps action menu rows responsive without physical tap-scale feedback', () => {
    render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Meal actions"
        items={[{ key: 'edit', label: 'Edit', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    const item = screen.getByRole('menuitem', { name: /Edit/i });
    expect(item).toHaveAttribute('data-no-press', 'true');
    expect(item).toHaveAttribute('data-tap-feedback', 'false');
  });

  it('resets stale panel position before measuring a newly opened action menu', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/components/ui/ActionMenu.jsx'), 'utf8');
    expect(source).toContain('setPanelPosition(null);');
    expect(source).toContain('updatePosition();');
  });

  it('unmounts normal action menus immediately when no panel motion is requested', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <ActionMenu
        open
        onOpenChange={vi.fn()}
        triggerTitle="Template actions"
        items={[{ key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    expect(screen.getByRole('menu', { name: 'Template actions' })).toBeInTheDocument();

    rerender(
      <ActionMenu
        open={false}
        onOpenChange={vi.fn()}
        triggerTitle="Template actions"
        items={[{ key: 'log', label: 'Log', icon: MenuIcon, onSelect: vi.fn() }]}
      />
    );

    act(() => {
      vi.runAllTimers();
    });
    expect(document.querySelector('[data-menu-motion="exiting"]')).not.toBeInTheDocument();
    expect(screen.queryByRole('menu', { name: 'Template actions' })).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
