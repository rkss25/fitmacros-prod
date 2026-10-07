// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import {
  collectPreviewModalFocusableElements,
  isolatePreviewModalBackground,
  resolvePreviewModalTabTarget,
} from './modalAccessibility.web';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Preview modal accessibility model', () => {
  it('collects only enabled tabbable controls inside the modal scope', () => {
    document.body.innerHTML = `
      <div id="scope">
        <button id="first">First</button>
        <button disabled>Disabled</button>
        <input id="field" />
        <button id="removed" tabindex="-1">Removed</button>
      </div>
    `;
    const scope = document.getElementById('scope') as HTMLElement;
    expect(collectPreviewModalFocusableElements(scope).map((element) => element.id)).toEqual(['first', 'field']);
  });

  it('wraps Tab from the last focusable control to the first', () => {
    document.body.innerHTML = '<div id="scope"><button id="first"></button><button id="last"></button></div>';
    const scope = document.getElementById('scope') as HTMLElement;
    const focusable = collectPreviewModalFocusableElements(scope);
    expect(resolvePreviewModalTabTarget(focusable, focusable[1], false)).toBe(focusable[0]);
  });

  it('wraps Shift+Tab from the first focusable control to the last', () => {
    document.body.innerHTML = '<div id="scope"><button id="first"></button><button id="last"></button></div>';
    const scope = document.getElementById('scope') as HTMLElement;
    const focusable = collectPreviewModalFocusableElements(scope);
    expect(resolvePreviewModalTabTarget(focusable, focusable[0], true)).toBe(focusable[1]);
  });

  it('does not interfere with Tab movement that already stays inside the scope', () => {
    document.body.innerHTML = '<div id="scope"><button id="first"></button><button id="middle"></button><button id="last"></button></div>';
    const scope = document.getElementById('scope') as HTMLElement;
    const focusable = collectPreviewModalFocusableElements(scope);
    expect(resolvePreviewModalTabTarget(focusable, focusable[1], false)).toBeNull();
  });

  it('isolates sibling background branches and restores their previous accessibility state', () => {
    document.body.innerHTML = `
      <main id="app"><button>Behind</button></main>
      <div id="portal"><div id="scope"><button>Inside</button></div></div>
    `;
    const scope = document.getElementById('scope') as HTMLElement;
    const app = document.getElementById('app') as HTMLElement;

    const restore = isolatePreviewModalBackground(scope);
    expect(app.getAttribute('aria-hidden')).toBe('true');
    expect(app.inert).toBe(true);

    restore();
    expect(app.hasAttribute('aria-hidden')).toBe(false);
    expect(app.inert).toBe(false);
  });
});
