import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

import Button from './Button';

afterEach(() => {
  cleanup();
});

describe('Button', () => {
  it('renders children text', () => {
    render(React.createElement(Button, { onClick: vi.fn() }, 'Save'));

    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(React.createElement(Button, { onClick: handleClick }, 'Save'));

    fireEvent.click(screen.getByText('Save'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(
      React.createElement(Button, { onClick: handleClick, disabled: true }, 'Save')
    );

    fireEvent.click(screen.getByText('Save'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders as type="button" by default', () => {
    render(React.createElement(Button, { onClick: vi.fn() }, 'Save'));

    const button = screen.getByText('Save').closest('button');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('applies fullWidth class when prop is true', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), fullWidth: true }, 'Save')
    );

    const button = screen.getByText('Save').closest('button');
    expect(button.className).toContain('fullWidth');
  });

  it('applies disabled styling when disabled', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), disabled: true }, 'Save')
    );

    const button = screen.getByText('Save').closest('button');
    expect(button).toBeDisabled();
  });


  it('supports the shared secondary button with accent interaction border', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), variant: 'secondary', accentBorderOnInteraction: true }, 'Maybe Later')
    );

    const button = screen.getByText('Maybe Later').closest('button');
    expect(button.className).toContain('secondary');
    expect(button.className).toContain('accentInteractiveBorder');
  });

  it('supports the shared premium variant', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), variant: 'premium' }, 'Go Premium')
    );

    const button = screen.getByText('Go Premium').closest('button');
    expect(button.className).toContain('premium');
  });


  it('supports shared rectangle button sizes and shapes', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), size: 'large', shape: 'pill' }, 'Continue')
    );

    const button = screen.getByText('Continue').closest('button');
    expect(button).toHaveAttribute('data-button-size', 'large');
    expect(button).toHaveAttribute('data-button-shape', 'pill');
  });

  it('supports the shared toast button size', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), size: 'toast' }, 'Reload')
    );

    const button = screen.getByText('Reload').closest('button');
    expect(button).toHaveAttribute('data-button-size', 'toast');
  });

  it('normalizes legacy public primary to the shared primary contract', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), variant: 'publicPrimary' }, 'Start tracking')
    );

    const button = screen.getByText('Start tracking').closest('button');
    expect(button).toHaveAttribute('data-button-variant', 'primary');
    expect(button.className).toContain('primary');
  });

  it('renders a shared button as a link when href is provided', () => {
    render(
      React.createElement(Button, { href: '/pricing', variant: 'publicSecondary' }, 'View plans')
    );

    const link = screen.getByText('View plans').closest('a');
    expect(link).toHaveAttribute('href', '/pricing');
    expect(link).toHaveAttribute('data-button-variant', 'secondary');
    expect(link.className).toContain('secondary');
  });


  it('renders with title attribute when provided', () => {
    render(
      React.createElement(Button, { onClick: vi.fn(), title: 'Save entry' }, 'Save')
    );

    expect(screen.getByTitle('Save entry')).toBeInTheDocument();
  });
});
