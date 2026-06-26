import { beforeEach, describe, expect, it, vi } from 'vitest';

const createTemplateMock = vi.fn();
const updateTemplateRepoMock = vi.fn();
const deleteTemplateRepoMock = vi.fn();
const trackEventMock = vi.fn();
const reportErrorMock = vi.fn();
const getUserFacingNetworkMessageMock = vi.fn((_error, fallback) => fallback);

vi.mock('../lib/firebase/templateRepo', () => ({
  listTemplates: vi.fn(),
  createTemplate: createTemplateMock,
  updateTemplate: updateTemplateRepoMock,
  deleteTemplate: deleteTemplateRepoMock,
}));

vi.mock('../lib/firebase/billingRepo', () => ({
  getPremiumEntitlement: vi.fn(),
  observePremiumEntitlement: vi.fn(() => () => {}),
}));


vi.mock('../lib/firebase/autoLogServerSync', () => ({
  syncMyAutoLogNow: vi.fn().mockResolvedValue({ ok: true }),
}));

vi.mock('../lib/firebase/usageQuotaApi', () => ({
  reserveUsageQuota: vi.fn().mockResolvedValue({ allowed: true }),
  usageQuotaTypes: {
    templateManagement: 'template_management',
  },
}));

vi.mock('./dailyLogStore', () => ({
  useDailyLogStore: {
    getState: () => ({
      refreshTodayLog: vi.fn(),
    }),
  },
}));

vi.mock('../lib/network/networkErrors', () => ({
  getUserFacingNetworkMessage: getUserFacingNetworkMessageMock,
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: reportErrorMock,
}));

vi.mock('../lib/observability/analytics', () => ({
  trackEvent: trackEventMock,
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: {
    premiumStateChanged: 'premium_state_changed',
    templatesLoaded: 'templates_loaded',
    templateCreated: 'template_created',
    templateCreateFailed: 'template_create_failed',
    templateUpdated: 'template_updated',
    templateUpdateFailed: 'template_update_failed',
    templateDeleted: 'template_deleted',
    templateDeleteFailed: 'template_delete_failed',
  },
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

const { useTemplateStore } = await import('./templateStore');
const { useBillingStore } = await import('./billingStore');
const {
  consumeTemplateManagementUsage,
  getTemplateManagementUsageState,
} = await import('../domain/templateUsageLimits');
const { featureKeys, FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT } = await import('../domain/features');

function resetStores() {
  localStorage.clear();
  useTemplateStore.setState({
    templates: [],
    templatesLoading: false,
    templateSaving: false,
    templateDeleting: false,
    templateError: '',
  });
  useBillingStore.getState().resetBilling();
}

function seedTemplates(count) {
  const templates = Array.from({ length: count }, (_, index) => ({
    id: `tpl_${index + 1}`,
    name: `Template ${index + 1}`,
    category: 'lunch',
    defaultServings: 1,
    proteinG: 30,
    carbsG: 40,
    fatG: 10,
    kcal: 370,
  }));

  useTemplateStore.setState({ templates });
  return templates;
}

function getLibraryUsageState() {
  return useBillingStore
    .getState()
    .getUsageState(featureKeys.unlimitedTemplates, useTemplateStore.getState().templates.length);
}

describe('templateLimit.integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStores();
  });

  it('enforces free-plan template caps across create, delete, edit, and upgrade flows', async () => {
    const seededTemplates = seedTemplates(10);
    createTemplateMock.mockImplementation(async (_uid, payload) => ({
      id: 'tpl_11',
      ...payload,
    }));
    updateTemplateRepoMock.mockImplementation(async (_uid, templateId, payload) => ({
      id: templateId,
      ...payload,
    }));
    deleteTemplateRepoMock.mockResolvedValue(undefined);

    const cappedLibraryState = getLibraryUsageState();
    expect(cappedLibraryState.allowed).toBe(false);
    expect(cappedLibraryState.limit).toBe(10);
    expect(cappedLibraryState.hasCapacity).toBe(false);

    if (cappedLibraryState.hasCapacity) {
      await useTemplateStore.getState().addTemplate('user_123', {
        name: 'Blocked Create',
        category: 'dinner',
      });
    }

    expect(createTemplateMock).not.toHaveBeenCalled();
    expect(useTemplateStore.getState().templates).toHaveLength(10);

    const removedTemplateId = await useTemplateStore
      .getState()
      .removeTemplate('user_123', seededTemplates[0].id);

    expect(removedTemplateId).toBe(seededTemplates[0].id);
    expect(useTemplateStore.getState().templates).toHaveLength(9);

    const afterDeleteLibraryState = getLibraryUsageState();
    expect(afterDeleteLibraryState.hasCapacity).toBe(true);

    const createdTemplate = await useTemplateStore.getState().addTemplate('user_123', {
      name: 'Allowed After Delete',
      category: 'dinner',
      proteinG: 25,
      carbsG: 35,
      fatG: 8,
      kcal: 312,
    });

    expect(createdTemplate).toMatchObject({ id: 'tpl_11', name: 'Allowed After Delete' });
    expect(useTemplateStore.getState().templates).toHaveLength(10);

    for (let index = 0; index < FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT; index += 1) {
      consumeTemplateManagementUsage(new Date('2026-03-28T00:00:00.000Z'));
    }

    const managementState = getTemplateManagementUsageState(
      new Date('2026-03-28T00:00:00.000Z')
    );
    expect(managementState.count).toBe(FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT);
    expect(managementState.hasCapacity).toBe(false);

    const canManageOnFreePlan =
      useBillingStore.getState().hasAccess(featureKeys.unlimitedTemplates) || managementState.hasCapacity;

    if (canManageOnFreePlan) {
      await useTemplateStore.getState().updateTemplate('user_123', 'tpl_2', {
        name: 'Edited Name',
        category: 'lunch',
      });
      await useTemplateStore.getState().removeTemplate('user_123', 'tpl_3');
    }

    expect(updateTemplateRepoMock).not.toHaveBeenCalled();
    expect(deleteTemplateRepoMock).toHaveBeenCalledTimes(1);
    expect(useTemplateStore.getState().templates).toHaveLength(10);

    useBillingStore.getState().setPreviewSubscription({
      plan: 'premium',
      status: 'active',
      entitlements: { unlimitedTemplates: true },
    });

    const premiumLibraryState = getLibraryUsageState();
    const premiumManagementStateAllowed = useBillingStore
      .getState()
      .hasAccess(featureKeys.unlimitedTemplates);

    expect(premiumLibraryState.allowed).toBe(true);
    expect(premiumLibraryState.limit).toBe(Infinity);
    expect(premiumLibraryState.hasCapacity).toBe(true);
    expect(premiumManagementStateAllowed).toBe(true);

    const updatedTemplate = await useTemplateStore.getState().updateTemplate('user_123', 'tpl_2', {
      name: 'Edited Name',
      category: 'lunch',
      proteinG: 30,
      carbsG: 40,
      fatG: 10,
      kcal: 370,
    });

    const deletedAfterUpgrade = await useTemplateStore
      .getState()
      .removeTemplate('user_123', 'tpl_3');

    expect(updatedTemplate).toMatchObject({ id: 'tpl_2', name: 'Edited Name' });
    expect(deletedAfterUpgrade).toBe('tpl_3');
    expect(updateTemplateRepoMock).toHaveBeenCalledTimes(1);
    expect(deleteTemplateRepoMock).toHaveBeenCalledTimes(2);
  });
});
