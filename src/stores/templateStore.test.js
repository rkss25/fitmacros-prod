import { beforeEach, describe, expect, it, vi } from 'vitest';

const listTemplatesMock = vi.fn();
const createTemplateMock = vi.fn();
const updateTemplateRepoMock = vi.fn();
const deleteTemplateRepoMock = vi.fn();
const getUserFacingNetworkMessageMock = vi.fn((_error, fallback) => fallback);
const reportErrorMock = vi.fn();
const trackEventMock = vi.fn();
const reserveUsageQuotaMock = vi.fn();

vi.mock('../lib/firebase/templateRepo', () => ({
  listTemplates: listTemplatesMock,
  createTemplate: createTemplateMock,
  updateTemplate: updateTemplateRepoMock,
  deleteTemplate: deleteTemplateRepoMock,
}));

vi.mock('../lib/firebase/usageQuotaApi', () => ({
  reserveUsageQuota: reserveUsageQuotaMock,
  usageQuotaTypes: { templateManagement: 'template_management' },
}));

vi.mock('../lib/firebase/billingRepo', () => ({
  getPremiumEntitlement: vi.fn(),
  observePremiumEntitlement: vi.fn(() => () => {}),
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
    templatesLoaded: 'templates_loaded',
    templateCreated: 'template_created',
    templateCreateFailed: 'template_create_failed',
    templateUpdated: 'template_updated',
    templateUpdateFailed: 'template_update_failed',
    templateDeleted: 'template_deleted',
    templateDeleteFailed: 'template_delete_failed',
    premiumStateChanged: 'premium_state_changed',
    premiumGateViewed: 'premium_gate_viewed',
    premiumUpgradeClicked: 'premium_upgrade_clicked',
  },
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

const { useTemplateStore } = await import('./templateStore');
const { useBillingStore } = await import('./billingStore');
const { FREE_TEMPLATE_LIMIT } = await import('../domain/features');

function resetStore() {
  useTemplateStore.setState({
    templates: [],
    templatesLoading: false,
    templateSaving: false,
    templateDeleting: false,
    templateError: '',
  });
  useBillingStore.getState().resetBilling();
}

describe('templateStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    reserveUsageQuotaMock.mockResolvedValue({ allowed: true });
    resetStore();
  });

  it('loads templates and clears loading state', async () => {
    const templates = [{ id: 'tpl_1', name: 'Chicken Rice', category: 'lunch' }];
    listTemplatesMock.mockResolvedValue(templates);

    const result = await useTemplateStore.getState().loadTemplates('user_123');

    expect(result).toEqual(templates);
    expect(listTemplatesMock).toHaveBeenCalledWith('user_123');
    expect(useTemplateStore.getState().templates).toEqual(templates);
    expect(useTemplateStore.getState().templatesLoading).toBe(false);
    expect(useTemplateStore.getState().templateError).toBe('');
  });

  it('adds then removes a template through the store lifecycle', async () => {
    const templateInput = { name: 'Meal Prep Bowl', category: 'dinner' };
    const createdTemplate = { id: 'tpl_2', ...templateInput };
    createTemplateMock.mockResolvedValue(createdTemplate);
    deleteTemplateRepoMock.mockResolvedValue(undefined);

    const created = await useTemplateStore.getState().addTemplate('user_123', templateInput);

    expect(created).toEqual(createdTemplate);
    expect(createTemplateMock).toHaveBeenCalledWith(
      'user_123',
      templateInput,
      expect.objectContaining({ clientActionId: expect.any(String) })
    );
    expect(useTemplateStore.getState().templates).toEqual([createdTemplate]);
    expect(useTemplateStore.getState().templateSaving).toBe(false);

    const removedId = await useTemplateStore.getState().removeTemplate('user_123', 'tpl_2');

    expect(removedId).toBe('tpl_2');
    expect(deleteTemplateRepoMock).toHaveBeenCalledWith('user_123', 'tpl_2');
    expect(useTemplateStore.getState().templates).toEqual([]);
    expect(useTemplateStore.getState().templateDeleting).toBe(false);
    expect(useTemplateStore.getState().templateError).toBe('');
  });

  it('updates a template favorite while preserving existing template fields', async () => {
    const existingTemplate = {
      id: 'tpl_fav',
      name: 'Chicken Rice',
      category: 'lunch',
      favorite: false,
      foodIconId: 'rice-bowl',
      defaultServings: 1,
      proteinG: 32,
      carbsG: 48,
      fatG: 10,
      kcal: 410,
      recurringLog: {
        enabled: true,
        startDate: '2026-05-20',
        endDate: '',
        isInfinite: true,
        mealSlot: 'lunch',
      },
    };
    const updatedTemplate = { ...existingTemplate, favorite: true };

    useTemplateStore.setState({ templates: [existingTemplate] });
    updateTemplateRepoMock.mockResolvedValue(updatedTemplate);

    const updated = await useTemplateStore
      .getState()
      .setTemplateFavorite('user_123', 'tpl_fav', true);

    expect(updated).toEqual(updatedTemplate);
    expect(updateTemplateRepoMock).toHaveBeenCalledWith(
      'user_123',
      'tpl_fav',
      expect.objectContaining({
        favorite: true,
        foodIconId: 'rice-bowl',
        recurringLog: expect.objectContaining({
          enabled: true,
          startDate: '2026-05-20',
          isInfinite: true,
        }),
      }),
      existingTemplate
    );
    expect(useTemplateStore.getState().templates).toEqual([updatedTemplate]);
  });



  it('uses distinct create idempotency keys when a saved meal photo changes', async () => {
    const baseTemplateInput = {
      name: 'Photo Bowl',
      category: 'breakfast',
      description: 'Photo test',
      defaultServings: 1,
      proteinG: 10,
      carbsG: 10,
      fatG: 7,
      kcal: 143,
    };
    const firstFoodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user_123/photo-a.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9000,
    };
    const secondFoodImage = {
      ...firstFoodImage,
      storagePath: 'meal_images/user_123/photo-b.webp',
    };

    createTemplateMock
      .mockResolvedValueOnce({ id: 'tpl_photo_a', ...baseTemplateInput, foodImage: firstFoodImage })
      .mockResolvedValueOnce({ id: 'tpl_photo_b', ...baseTemplateInput, foodImage: secondFoodImage });

    const first = await useTemplateStore.getState().addTemplate('user_123', {
      ...baseTemplateInput,
      foodImage: firstFoodImage,
    });
    const second = await useTemplateStore.getState().addTemplate('user_123', {
      ...baseTemplateInput,
      foodImage: secondFoodImage,
    });

    expect(first).toMatchObject({ id: 'tpl_photo_a', foodImage: firstFoodImage });
    expect(second).toMatchObject({ id: 'tpl_photo_b', foodImage: secondFoodImage });

    const firstClientActionId = createTemplateMock.mock.calls[0][2].clientActionId;
    const secondClientActionId = createTemplateMock.mock.calls[1][2].clientActionId;

    expect(firstClientActionId).toEqual(expect.any(String));
    expect(secondClientActionId).toEqual(expect.any(String));
    expect(secondClientActionId).not.toBe(firstClientActionId);
  });

  it('reuses a pending clientActionId for a failed template create retry until success', async () => {
    const templateInput = { name: 'Retry Bowl', category: 'lunch', proteinG: 30, carbsG: 40, fatG: 10, kcal: 370 };
    const createdTemplate = { id: 'tpl_retry', ...templateInput };

    createTemplateMock
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(createdTemplate)
      .mockResolvedValueOnce({ id: 'tpl_retry_new', ...templateInput });

    const first = await useTemplateStore.getState().addTemplate('user_123', templateInput);
    const second = await useTemplateStore.getState().addTemplate('user_123', templateInput);
    const third = await useTemplateStore.getState().addTemplate('user_123', templateInput);

    expect(first).toBeNull();
    expect(second).toEqual(createdTemplate);
    expect(third).toEqual(expect.objectContaining({ id: 'tpl_retry_new' }));

    const firstClientActionId = createTemplateMock.mock.calls[0][2].clientActionId;
    const secondClientActionId = createTemplateMock.mock.calls[1][2].clientActionId;
    const thirdClientActionId = createTemplateMock.mock.calls[2][2].clientActionId;

    expect(secondClientActionId).toBe(firstClientActionId);
    expect(thirdClientActionId).not.toBe(firstClientActionId);
  });

  it('surfaces a user-facing error when adding fails', async () => {
    createTemplateMock.mockRejectedValue(new Error('write failed'));

    const result = await useTemplateStore
      .getState()
      .addTemplate('user_123', { name: 'Meal Prep', category: 'dinner' });

    expect(result).toBeNull();
    expect(reportErrorMock).toHaveBeenCalledTimes(1);
    expect(useTemplateStore.getState().templateSaving).toBe(false);
    expect(useTemplateStore.getState().templateError).toBe(
      'Couldn’t save template.'
    );
  });


  it('blocks direct free-plan template creates after the library limit', async () => {
    const templates = Array.from({ length: FREE_TEMPLATE_LIMIT }, (_, index) => ({
      id: `tpl_${index + 1}`,
      name: `Template ${index + 1}`,
      category: 'lunch',
    }));

    useTemplateStore.setState({ templates });

    const result = await useTemplateStore.getState().addTemplate('user_123', {
      name: 'Blocked Template',
      category: 'dinner',
    });

    expect(result).toBeNull();
    expect(createTemplateMock).not.toHaveBeenCalled();
    expect(useTemplateStore.getState().templates).toHaveLength(FREE_TEMPLATE_LIMIT);
    expect(useTemplateStore.getState().templateError).toBe(
      'Free template limit reached. Premium unlocks more saved templates.'
    );
  });

  it('blocks direct free-plan template creates with enabled auto-log', async () => {
    const result = await useTemplateStore.getState().addTemplate('user_123', {
      name: 'Recurring Breakfast',
      category: 'breakfast',
      recurringLog: {
        enabled: true,
        startDate: '2026-06-09',
        isInfinite: true,
        daysOfWeek: [1, 2, 3],
      },
    });

    expect(result).toBeNull();
    expect(createTemplateMock).not.toHaveBeenCalled();
    expect(useTemplateStore.getState().templateError).toBe(
      'Auto-log is a Premium feature.'
    );
  });

  it('blocks direct free-plan template updates that enable auto-log', async () => {
    const templates = [
      { id: 'tpl_1', name: 'Template 1', category: 'breakfast' },
    ];

    useTemplateStore.setState({ templates });

    const result = await useTemplateStore.getState().updateTemplate('user_123', 'tpl_1', {
      name: 'Template 1',
      category: 'breakfast',
      recurringLog: {
        enabled: true,
        startDate: '2026-06-09',
        isInfinite: true,
        daysOfWeek: [1, 2, 3],
      },
    });

    expect(result).toBeNull();
    expect(updateTemplateRepoMock).not.toHaveBeenCalled();
    expect(useTemplateStore.getState().templates).toEqual(templates);
    expect(useTemplateStore.getState().templateError).toBe(
      'Auto-log is a Premium feature.'
    );
  });

  it('allows premium template updates that enable auto-log', async () => {
    const templates = [
      { id: 'tpl_1', name: 'Template 1', category: 'breakfast' },
    ];
    const payload = {
      name: 'Template 1',
      category: 'breakfast',
      recurringLog: {
        enabled: true,
        startDate: '2026-06-09',
        isInfinite: true,
        daysOfWeek: [1, 2, 3],
      },
    };

    useTemplateStore.setState({ templates });
    useBillingStore.getState().setPreviewSubscription({
      plan: 'premium',
      status: 'active',
      entitlements: { autoLog: true, unlimitedTemplates: true },
    });
    updateTemplateRepoMock.mockResolvedValue({ id: 'tpl_1', ...payload });

    const result = await useTemplateStore.getState().updateTemplate(
      'user_123',
      'tpl_1',
      payload
    );

    expect(result).toMatchObject({ id: 'tpl_1', recurringLog: payload.recurringLog });
    expect(updateTemplateRepoMock).toHaveBeenCalledTimes(1);
  });

  it('blocks direct free-plan template edits and deletes after the weekly management limit', async () => {
    const templates = [
      { id: 'tpl_1', name: 'Template 1', category: 'lunch' },
      { id: 'tpl_2', name: 'Template 2', category: 'dinner' },
    ];

    useTemplateStore.setState({ templates });

    reserveUsageQuotaMock.mockResolvedValue({
      allowed: false,
      error: 'Free template edits used. Premium unlocks more template changes.',
      code: 'template_management_weekly_limit_reached',
    });

    const updated = await useTemplateStore.getState().updateTemplate('user_123', 'tpl_1', {
      name: 'Blocked Edit',
      category: 'lunch',
    });
    const removed = await useTemplateStore.getState().removeTemplate('user_123', 'tpl_2');

    expect(updated).toBeNull();
    expect(removed).toBeNull();
    expect(updateTemplateRepoMock).not.toHaveBeenCalled();
    expect(deleteTemplateRepoMock).not.toHaveBeenCalled();
    expect(useTemplateStore.getState().templates).toEqual(templates);
    expect(useTemplateStore.getState().templateError).toBe(
      'Free template edits used. Premium unlocks more template changes.'
    );
  });
});
