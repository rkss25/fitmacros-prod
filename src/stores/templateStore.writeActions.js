import { buildTemplateMutationInput } from '../domain/templates';
import { reserveUsageQuota, usageQuotaTypes } from '../lib/firebase/usageQuotaApi';
import { useDailyLogStore } from './dailyLogStore';


const TEMPLATE_LIBRARY_LIMIT_ERROR = 'Free template limit reached. Premium unlocks more saved templates.';
const TEMPLATE_MANAGEMENT_LIMIT_ERROR = 'Free template edits used. Premium unlocks more template changes.';
const TEMPLATE_AUTO_LOG_LIMIT_ERROR = 'Auto-log is a Premium feature.';

const PENDING_TEMPLATE_CREATE_ACTION_IDS_STORAGE_KEY = 'fitmacros.templates.pendingCreateActionIds.v1';
const PENDING_TEMPLATE_CREATE_ACTION_ID_TTL_MS = 24 * 60 * 60 * 1000;

function nowMs() {
  return Date.now();
}

function createClientActionId() {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `template-${nowMs().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function readPendingTemplateCreateActionIds() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(PENDING_TEMPLATE_CREATE_ACTION_IDS_STORAGE_KEY) || '{}'
    );

    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePendingTemplateCreateActionIds(nextMap) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(
      PENDING_TEMPLATE_CREATE_ACTION_IDS_STORAGE_KEY,
      JSON.stringify(nextMap)
    );
  } catch {
    // Ignore storage failures. In-flight operation de-duping still protects immediate retries.
  }
}

function prunePendingTemplateCreateActionIds(pendingMap, timestamp = nowMs()) {
  return Object.fromEntries(
    Object.entries(pendingMap || {}).filter(([, value]) => {
      const createdAt = Number(value?.createdAt || 0);
      return (
        value?.clientActionId &&
        timestamp - createdAt <= PENDING_TEMPLATE_CREATE_ACTION_ID_TTL_MS
      );
    })
  );
}

function buildFoodImageCreateRequestFingerprint(foodImage = null) {
  if (!foodImage || typeof foodImage !== 'object') {
    return null;
  }

  return {
    source: String(foodImage.source || '').trim(),
    storagePath: String(foodImage.storagePath || '').trim(),
    contentType: String(foodImage.contentType || '').trim(),
    width: Number(foodImage.width || 0),
    height: Number(foodImage.height || 0),
    sizeBytes: Number(foodImage.sizeBytes || 0),
  };
}

function buildTemplateCreateRequestKey(uid, templateInput = {}) {
  return JSON.stringify({
    uid: String(uid || '').trim(),
    name: String(templateInput?.name || '').trim(),
    category: String(templateInput?.category || '').trim(),
    description: String(templateInput?.description || '').trim(),
    defaultServings: Number(templateInput?.defaultServings || 1),
    proteinG: Number(templateInput?.proteinG || 0),
    carbsG: Number(templateInput?.carbsG || 0),
    fatG: Number(templateInput?.fatG || 0),
    kcal: Number(templateInput?.kcal || 0),
    foodIconId: String(templateInput?.foodIconId || '').trim(),
    foodImage: buildFoodImageCreateRequestFingerprint(templateInput?.foodImage || null),
    recurringLog: templateInput?.recurringLog || null,
  });
}

function templateInputEnablesAutoLog(templateInput = {}) {
  return Boolean(templateInput?.recurringLog?.enabled);
}

function getOrCreatePendingTemplateCreateActionId(requestKey) {
  const safeRequestKey = String(requestKey || '').trim();
  if (!safeRequestKey) {
    return createClientActionId();
  }

  const timestamp = nowMs();
  const pendingMap = prunePendingTemplateCreateActionIds(
    readPendingTemplateCreateActionIds(),
    timestamp
  );
  const existing = pendingMap[safeRequestKey]?.clientActionId;

  if (existing) {
    pendingMap[safeRequestKey] = {
      ...pendingMap[safeRequestKey],
      lastUsedAt: timestamp,
    };
    writePendingTemplateCreateActionIds(pendingMap);
    return existing;
  }

  const clientActionId = createClientActionId();
  pendingMap[safeRequestKey] = {
    clientActionId,
    createdAt: timestamp,
    lastUsedAt: timestamp,
  };
  writePendingTemplateCreateActionIds(pendingMap);
  return clientActionId;
}

function clearPendingTemplateCreateActionId(requestKey) {
  const safeRequestKey = String(requestKey || '').trim();
  if (!safeRequestKey) {
    return;
  }

  const pendingMap = readPendingTemplateCreateActionIds();
  if (!pendingMap[safeRequestKey]) {
    return;
  }

  delete pendingMap[safeRequestKey];
  writePendingTemplateCreateActionIds(
    prunePendingTemplateCreateActionIds(pendingMap)
  );
}

export function createTemplateWriteActions({ set, get, deps }) {
  const {
    createTemplate,
    updateTemplate,
    deleteTemplate,
    trackEvent,
    analyticsEvents,
    reportError,
    getUserFacingNetworkMessage,
    safeSetStoreState,
    getTemplateMutationAccess,
    syncMyAutoLogNow,
  } = deps;


  async function syncAutoLogForSavedTemplate(uid, template) {
    if (!uid || !template?.id || !template?.recurringLog?.enabled || typeof syncMyAutoLogNow !== 'function') {
      return;
    }

    try {
      const result = await syncMyAutoLogNow({ templateId: template.id });
      if (result?.ok) {
        await useDailyLogStore.getState().refreshTodayLog(uid);
      }
    } catch (error) {
      reportError(error, {
        area: 'templates',
        action: 'sync_saved_auto_log_template',
        templateId: template.id,
      });
    }
  }

  function setTemplateLimitError(message, actionName) {
    safeSetStoreState(
      set,
      {
        templateSaving: false,
        templateDeleting: false,
        templateError: message,
      },
      {
        storeName: 'templateStore',
        actionName,
      }
    );
  }

  function canMutateAutoLog(templateInput = {}, options = {}) {
    if (options.enforceAutoLog !== false && templateInputEnablesAutoLog(templateInput)) {
      return typeof getTemplateMutationAccess === 'function'
        ? getTemplateMutationAccess({ action: 'autoLog' })
        : { allowed: true };
    }

    return { allowed: true };
  }

  async function reserveTemplateManagementIfNeeded(manageAccess, options = {}) {
    if (options.enforceManagementLimit === false || manageAccess?.hasUnlimitedTemplates) {
      return { allowed: true };
    }

    const usage = await reserveUsageQuota(usageQuotaTypes.templateManagement);
    if (!usage.allowed && usage.code === 'usage_quota_auth_required') {
      return { allowed: true };
    }

    if (!usage.allowed) {
      setTemplateLimitError(
        usage.error || TEMPLATE_MANAGEMENT_LIMIT_ERROR,
        options.actionName || 'template_management_limit_blocked'
      );
      return usage;
    }

    return usage;
  }

  return {
    addTemplate: async (uid, templateInput) => {
      if (!uid) return null;

      const createAccess = typeof getTemplateMutationAccess === 'function'
        ? getTemplateMutationAccess({
          action: 'create',
          currentTemplateCount: get().templates.length,
        })
        : { allowed: true };

      if (!createAccess.allowed) {
        setTemplateLimitError(TEMPLATE_LIBRARY_LIMIT_ERROR, 'add_template_limit_blocked');
        return null;
      }

      const autoLogAccess = canMutateAutoLog(templateInput);

      if (!autoLogAccess.allowed) {
        setTemplateLimitError(TEMPLATE_AUTO_LOG_LIMIT_ERROR, 'add_template_auto_log_blocked');
        return null;
      }

      safeSetStoreState(
        set,
        { templateSaving: true, templateError: '' },
        {
          storeName: 'templateStore',
          actionName: 'add_template_start',
        }
      );

      try {
        const createRequestKey = buildTemplateCreateRequestKey(uid, templateInput);
        const clientActionId = getOrCreatePendingTemplateCreateActionId(createRequestKey);
        const created = await createTemplate(uid, templateInput, { clientActionId });
        clearPendingTemplateCreateActionId(createRequestKey);

        const current = get().templates;

        safeSetStoreState(
          set,
          {
            templates: [created, ...current],
            templateSaving: false,
            templateError: '',
          },
          {
            storeName: 'templateStore',
            actionName: 'add_template_success',
          }
        );

        trackEvent(analyticsEvents.templateCreated, {
          templateId: created.id,
          category: created.category,
          templateCount: current.length + 1,
        });

        await syncAutoLogForSavedTemplate(uid, created);

        return created;
      } catch (error) {
        reportError(error, {
          area: 'templates',
          action: 'create_template',
        });

        trackEvent(analyticsEvents.templateCreateFailed, {
          category: templateInput?.category || 'unknown',
        });

        safeSetStoreState(
          set,
          {
            templateSaving: false,
            templateError: getUserFacingNetworkMessage(
              error,
              'Couldn’t save template.'
            ),
          },
          {
            storeName: 'templateStore',
            actionName: 'add_template_failure',
          }
        );

        return null;
      }
    },

    updateTemplate: async (uid, templateId, templateInput, options = {}) => {
      if (!uid || !templateId) return null;

      const shouldEnforceManagementLimit = options.enforceManagementLimit !== false;
      const manageAccess = shouldEnforceManagementLimit && typeof getTemplateMutationAccess === 'function'
        ? getTemplateMutationAccess({ action: 'manage' })
        : { allowed: true, hasUnlimitedTemplates: true };

      if (!manageAccess.allowed) {
        setTemplateLimitError(TEMPLATE_MANAGEMENT_LIMIT_ERROR, 'update_template_limit_blocked');
        return null;
      }

      const managementUsage = await reserveTemplateManagementIfNeeded(manageAccess, {
        ...options,
        actionName: 'update_template_limit_blocked',
      });
      if (!managementUsage.allowed) {
        return null;
      }

      const autoLogAccess = canMutateAutoLog(templateInput, options);

      if (!autoLogAccess.allowed) {
        setTemplateLimitError(TEMPLATE_AUTO_LOG_LIMIT_ERROR, 'update_template_auto_log_blocked');
        return null;
      }

      safeSetStoreState(
        set,
        { templateSaving: true, templateError: '' },
        {
          storeName: 'templateStore',
          actionName: 'update_template_start',
        }
      );

      try {
        const existingTemplate = get().templates.find((item) => item.id === templateId) || null;
        const updated = await updateTemplate(
          uid,
          templateId,
          templateInput,
          existingTemplate
        );
        const current = get().templates;

        safeSetStoreState(
          set,
          {
            templates: current.map((item) =>
              item.id === templateId ? updated : item
            ),
            templateSaving: false,
            templateError: '',
          },
          {
            storeName: 'templateStore',
            actionName: 'update_template_success',
          }
        );

        trackEvent(analyticsEvents.templateUpdated, {
          templateId: updated.id,
          category: updated.category,
        });

        await syncAutoLogForSavedTemplate(uid, updated);

        return updated;
      } catch (error) {
        reportError(error, {
          area: 'templates',
          action: 'update_template',
          templateId,
        });

        trackEvent(analyticsEvents.templateUpdateFailed, {
          templateId,
          category: templateInput?.category || 'unknown',
        });

        safeSetStoreState(
          set,
          {
            templateSaving: false,
            templateError: getUserFacingNetworkMessage(
              error,
              'Couldn’t save template.'
            ),
          },
          {
            storeName: 'templateStore',
            actionName: 'update_template_failure',
          }
        );

        return null;
      }
    },

    setTemplateFavorite: async (uid, templateId, favorite) => {
      if (!uid || !templateId) return null;

      const existingTemplate = get().templates.find((item) => item.id === templateId) || null;

      if (!existingTemplate) {
        return null;
      }

      return get().updateTemplate(
        uid,
        templateId,
        buildTemplateMutationInput(existingTemplate, { favorite: Boolean(favorite) }),
        { enforceManagementLimit: false, enforceAutoLog: false }
      );
    },

    removeTemplate: async (uid, templateId) => {
      if (!uid || !templateId) return null;

      const manageAccess = typeof getTemplateMutationAccess === 'function'
        ? getTemplateMutationAccess({ action: 'manage' })
        : { allowed: true, hasUnlimitedTemplates: true };

      if (!manageAccess.allowed) {
        setTemplateLimitError(TEMPLATE_MANAGEMENT_LIMIT_ERROR, 'remove_template_limit_blocked');
        return null;
      }

      const managementUsage = await reserveTemplateManagementIfNeeded(manageAccess, {
        actionName: 'remove_template_limit_blocked',
      });
      if (!managementUsage.allowed) {
        return null;
      }

      safeSetStoreState(
        set,
        { templateDeleting: true, templateError: '' },
        {
          storeName: 'templateStore',
          actionName: 'remove_template_start',
        }
      );

      try {
        await deleteTemplate(uid, templateId);

        const current = get().templates;

        safeSetStoreState(
          set,
          {
            templates: current.filter((item) => item.id !== templateId),
            templateDeleting: false,
            templateError: '',
          },
          {
            storeName: 'templateStore',
            actionName: 'remove_template_success',
          }
        );

        trackEvent(analyticsEvents.templateDeleted, {
          templateId,
          templateCount: Math.max(current.length - 1, 0),
        });

        return templateId;
      } catch (error) {
        reportError(error, {
          area: 'templates',
          action: 'delete_template',
          templateId,
        });

        trackEvent(analyticsEvents.templateDeleteFailed, {
          templateId,
        });

        safeSetStoreState(
          set,
          {
            templateDeleting: false,
            templateError: getUserFacingNetworkMessage(
              error,
              'Couldn’t delete template.'
            ),
          },
          {
            storeName: 'templateStore',
            actionName: 'remove_template_failure',
          }
        );

        return null;
      }
    },
  };
}
