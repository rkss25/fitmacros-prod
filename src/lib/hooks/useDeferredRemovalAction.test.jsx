import React, { useEffect } from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import useDeferredRemovalAction from './useDeferredRemovalAction';

function DeferredRemovalHarness({ items, onAction }) {
  const action = useDeferredRemovalAction({
    items,
    successVisibilityMs: 420,
    removalVisibilityMs: 320,
  });

  useEffect(() => {
    onAction(action);
  }, [action, onAction]);

  return (
    <ul>
      {action.visibleItems.map((item) => (
        <li
          key={item.id}
          data-testid={`item-${item.id}`}
          data-removing={action.removingKey === item.id ? 'true' : 'false'}
        >
          {item.name}
        </li>
      ))}
    </ul>
  );
}

describe('useDeferredRemovalAction', () => {
  it('keeps a deleted item visible for the success/check state before the removal phase starts', () => {
    vi.useFakeTimers();

    let action;
    const handleAction = (nextAction) => {
      action = nextAction;
    };

    const initialItems = [
      { id: 'entry-1', name: 'Chicken' },
      { id: 'entry-2', name: 'Rice' },
    ];

    const { rerender } = render(
      <DeferredRemovalHarness items={initialItems} onAction={handleAction} />
    );

    act(() => {
      action.begin(initialItems[0], 0);
    });

    rerender(
      <DeferredRemovalHarness items={[initialItems[1]]} onAction={handleAction} />
    );

    expect(screen.getByTestId('item-entry-1')).toHaveAttribute('data-removing', 'false');

    act(() => {
      action.succeed();
    });

    expect(screen.getByTestId('item-entry-1')).toHaveAttribute('data-removing', 'false');

    act(() => {
      vi.advanceTimersByTime(419);
    });

    expect(screen.getByTestId('item-entry-1')).toHaveAttribute('data-removing', 'false');

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.getByTestId('item-entry-1')).toHaveAttribute('data-removing', 'true');

    act(() => {
      vi.advanceTimersByTime(320);
    });

    expect(screen.queryByTestId('item-entry-1')).not.toBeInTheDocument();

    vi.useRealTimers();
  });
});
