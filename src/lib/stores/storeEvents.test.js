import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  onStoreEvent,
  emitStoreEvent,
  clearAllStoreEventListeners,
} from './storeEvents';

beforeEach(() => {
  clearAllStoreEventListeners();
});

describe('storeEvents', () => {
  it('calls listener when event is emitted', () => {
    const listener = vi.fn();
    onStoreEvent('test:event', listener);
    emitStoreEvent('test:event', { userId: '123' });
    expect(listener).toHaveBeenCalledWith({ userId: '123' });
  });

  it('supports multiple listeners for the same event', () => {
    const listener1 = vi.fn();
    const listener2 = vi.fn();
    onStoreEvent('test:multi', listener1);
    onStoreEvent('test:multi', listener2);
    emitStoreEvent('test:multi', 'data');
    expect(listener1).toHaveBeenCalledWith('data');
    expect(listener2).toHaveBeenCalledWith('data');
  });

  it('unsubscribes when dispose function is called', () => {
    const listener = vi.fn();
    const unsubscribe = onStoreEvent('test:unsub', listener);
    unsubscribe();
    emitStoreEvent('test:unsub', 'data');
    expect(listener).not.toHaveBeenCalled();
  });

  it('does not throw when emitting with no listeners', () => {
    expect(() => emitStoreEvent('test:nobody')).not.toThrow();
  });

  it('does not throw when a listener throws', () => {
    onStoreEvent('test:throws', () => {
      throw new Error('boom');
    });
    const safeListener = vi.fn();
    onStoreEvent('test:throws', safeListener);
    expect(() => emitStoreEvent('test:throws', 'data')).not.toThrow();
    expect(safeListener).toHaveBeenCalledWith('data');
  });

  it('clearAllStoreEventListeners removes everything', () => {
    const listener = vi.fn();
    onStoreEvent('test:clear', listener);
    clearAllStoreEventListeners();
    emitStoreEvent('test:clear', 'data');
    expect(listener).not.toHaveBeenCalled();
  });

  it('ignores non-function listeners', () => {
    const unsub = onStoreEvent('test:invalid', null);
    expect(typeof unsub).toBe('function');
    expect(() => emitStoreEvent('test:invalid')).not.toThrow();
  });
});
