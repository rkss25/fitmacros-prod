import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const globalsCss = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf8');

describe('public route motion contract', () => {
  it('uses the shared motion tokens instead of ad hoc public easing and distances', () => {
    expect(globalsCss).toContain('fm-public-route-transition');
    expect(globalsCss).toContain('animation: fm-public-content-enter var(--motion-duration-screen-transition, var(--motion-duration-standard)) var(--motion-easing-standard) both;');
    expect(globalsCss).toContain('transform: translateY(var(--motion-distance-screen-transition, 6px));');
    expect(globalsCss).toContain('transform: translateX(var(--motion-distance-screen-transition, 6px));');
    expect(globalsCss).toContain('transform var(--motion-duration-screen-transition, var(--motion-duration-standard)) var(--motion-easing-standard)');
    expect(globalsCss).not.toContain('transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)');
  });

  it('keeps public reduced-motion behavior non-animated', () => {
    expect(globalsCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(globalsCss).toContain('animation: none;');
    expect(globalsCss).toContain('transition: none;');
    expect(globalsCss).toContain('transform: none;');
  });
});
