import { describe, expect, it, vi } from 'vitest';
import { createTemplateReadActions } from './templateStore.readActions';

function createHarness() {
  let state = {
    templates: [{ id: 'tpl_1', name: 'Chicken Rice' }],
    templatesLoading: false,
    templateError: '',
    templatesLastFetchedAt: 0,
  };

  const set = (updater) => {
    const patch = typeof updater === 'function' ? updater(state) : updater;
    state = { ...state, ...patch };
  };
  const get = () => state;
  const deps = {
    listTemplates: vi.fn(),
    trackEvent: vi.fn(),
    analyticsEvents: { templatesLoaded: 'templates_loaded' },
    reportError: vi.fn(),
    safeSetStoreState: (setFn, updater) => setFn(updater),
  };

  const actions = createTemplateReadActions({ set, get, deps });
  return { get, deps, actions };
}

describe('templateStore passive read UX', () => {
  it('keeps cached meal templates and does not set inline read errors when loading fails', async () => {
    const { get, deps, actions } = createHarness();
    deps.listTemplates.mockRejectedValue(new Error('Missing or insufficient permissions.'));

    const result = await actions.loadTemplates('user_123', { force: true });

    expect(result).toEqual([{ id: 'tpl_1', name: 'Chicken Rice' }]);
    expect(get().templatesLoading).toBe(false);
    expect(get().templateError).toBe('');
    expect(deps.reportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ area: 'templates', action: 'load_templates' })
    );
  });
});
