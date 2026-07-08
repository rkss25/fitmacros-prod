import { describe, expect, it } from 'vitest';
import { Ham } from 'lucide-react';

import { appIcons } from './appIcons';

describe('appIcons shared macro icons', () => {
  it('uses Lucide Ham as the shared protein icon across app callers', () => {
    expect(appIcons.onboarding.plan.protein).toBe(Ham);
  });
});
