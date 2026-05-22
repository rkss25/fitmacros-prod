import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  guardWrite,
  isWriteThrottled,
  recordWrite,
  resetWriteThrottle,
  getWriteCountInWindow,
} from './writeThrottle';

beforeEach(() => {
  resetWriteThrottle();
});

describe('writeThrottle', () => {
  it('allows writes under the limit', () => {
    expect(isWriteThrottled('test_op', { maxWrites: 5 })).toBe(false);
    expect(() => guardWrite('test_op', { maxWrites: 5 })).not.toThrow();
  });

  it('blocks writes at the limit', () => {
    for (let i = 0; i < 5; i++) {
      recordWrite('test_op');
    }

    expect(isWriteThrottled('test_op', { maxWrites: 5 })).toBe(true);
    expect(() => guardWrite('test_op', { maxWrites: 5 })).toThrow(
      /too quickly/
    );
  });

  it('tracks separate operation keys independently', () => {
    for (let i = 0; i < 5; i++) {
      recordWrite('op_a');
    }

    expect(isWriteThrottled('op_a', { maxWrites: 5 })).toBe(true);
    expect(isWriteThrottled('op_b', { maxWrites: 5 })).toBe(false);
  });

  it('reports correct write count', () => {
    recordWrite('counter_test');
    recordWrite('counter_test');
    recordWrite('counter_test');

    expect(getWriteCountInWindow('counter_test')).toBe(3);
  });

  it('resets throttle for a specific key', () => {
    for (let i = 0; i < 5; i++) {
      recordWrite('reset_test');
    }

    expect(isWriteThrottled('reset_test', { maxWrites: 5 })).toBe(true);
    resetWriteThrottle('reset_test');
    expect(isWriteThrottled('reset_test', { maxWrites: 5 })).toBe(false);
  });

  it('resets all throttles when called without key', () => {
    recordWrite('a');
    recordWrite('b');
    resetWriteThrottle();

    expect(getWriteCountInWindow('a')).toBe(0);
    expect(getWriteCountInWindow('b')).toBe(0);
  });

  it('guardWrite records the write when allowed', () => {
    guardWrite('guard_test', { maxWrites: 10 });
    guardWrite('guard_test', { maxWrites: 10 });

    expect(getWriteCountInWindow('guard_test')).toBe(2);
  });
});
