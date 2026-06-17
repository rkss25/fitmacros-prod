import { create } from 'zustand';
import {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
} from '../lib/firebase/templateRepo';
import { syncMyAutoLogNow } from '../lib/firebase/autoLogServerSync';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { featureKeys } from '../domain/features';
import { getTemplateManagementUsageState } from '../domain/templateUsageLimits';
import { createTemplateReadActions } from './templateStore.readActions';
import { createTemplateWriteActions } from './templateStore.writeActions';
import { useBillingStore } from './billingStore';

function getTemplateMutationAccess({ action, currentTemplateCount = 0 } = {}) {
  const billingState = useBillingStore.getState();
  const hasUnlimitedTemplates = billingState.hasAccess(featureKeys.unlimitedTemplates);

  if (action === 'autoLog') {
    const hasAutoLogAccess = billingState.hasAccess(featureKeys.autoLog);

    return {
      allowed: hasAutoLogAccess,
      hasAutoLogAccess,
      reason: hasAutoLogAccess ? '' : 'auto_log_locked',
    };
  }

  if (hasUnlimitedTemplates) {
    return { allowed: true, hasUnlimitedTemplates: true, reason: '' };
  }

  if (action === 'create') {
    const usageState = billingState.getUsageState(
      featureKeys.unlimitedTemplates,
      currentTemplateCount
    );

    return {
      allowed: Boolean(usageState.hasCapacity),
      hasUnlimitedTemplates: false,
      reason: usageState.hasCapacity ? '' : 'library_limit',
      usageState,
    };
  }

  if (action === 'manage') {
    const usageState = getTemplateManagementUsageState();

    return {
      allowed: Boolean(usageState.hasCapacity),
      hasUnlimitedTemplates: false,
      reason: usageState.hasCapacity ? '' : 'management_limit',
      usageState,
    };
  }

  return { allowed: true, hasUnlimitedTemplates: false, reason: '' };
}

const templateStoreDeps = {
  getTemplateMutationAccess,
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  syncMyAutoLogNow,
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
