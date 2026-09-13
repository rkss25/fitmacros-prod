import { describe, expect, it } from 'vitest';

import { getPressMotionProfile } from './pressMotionContract';

describe('press motion contract', () => {
  it('keeps raw pressables static unless motion is explicitly requested', () => {
    expect(getPressMotionProfile('none')).toMatchObject({ scale: 1, opacity: 1 });
  });

  it('uses bounded transform/opacity feedback for native controls', () => {
    const subtle = getPressMotionProfile('subtle');
    const standard = getPressMotionProfile('standard');

    expect(subtle.scale).toBeGreaterThan(0.95);
    expect(subtle.scale).toBeLessThan(1);
    expect(standard.scale).toBeGreaterThan(0.95);
    expect(standard.scale).toBeLessThan(subtle.scale);
    expect(standard.opacity).toBeGreaterThan(0.9);
  });
});
