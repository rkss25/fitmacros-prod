import { create } from 'zustand';
import {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
} from '../lib/firebase/templateRepo';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { createTemplateReadActions } from './templateStore.readActions';
import { createTemplateWriteActions } from './templateStore.writeActions';

const templateStoreDeps = {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  getUserFacingNetworkMessage,
  reportError,
  trackEvent,
  analyticsEvents,
  safeSetStoreState,
};

function buildInitialTemplateState() {
  return {
    templates: [],
    templatesLoading: false,
    templateSaving: false,
    templateDeleting: false,
    templateError: '',
    templatesLastFetchedAt: 0,
  };
}

export const useTemplateStore = create((set, get) => ({
  ...buildInitialTemplateState(),

  clearTemplateError: () =>
    safeSetStoreState(
      set,
      { templateError: '' },
      {
        storeName: 'templateStore',
        actionName: 'clear_template_error',
      }
    ),

  ...createTemplateReadActions({
    set,
    get,
    deps: templateStoreDeps,
  }),

  ...createTemplateWriteActions({
    set,
    get,
    deps: templateStoreDeps,
  }),

  clearTemplates: () =>
    safeSetStoreState(
      set,
      buildInitialTemplateState(),
      {
        storeName: 'templateStore',
        actionName: 'clear_templates',
      }
    ),
}));
