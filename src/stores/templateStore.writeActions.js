import { buildTemplateMutationInput } from '../domain/templates';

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
  } = deps;

  return {
    addTemplate: async (uid, templateInput) => {
      if (!uid) return null;

      safeSetStoreState(
        set,
        { templateSaving: true, templateError: '' },
        {
          storeName: 'templateStore',
          actionName: 'add_template_start',
        }
      );

      try {
        const created = await createTemplate(uid, templateInput);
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
              'Unable to save this meal right now. Please try again.'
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

    updateTemplate: async (uid, templateId, templateInput) => {
      if (!uid || !templateId) return null;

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
              'Unable to save your meal changes right now. Please try again.'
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
        buildTemplateMutationInput(existingTemplate, { favorite: Boolean(favorite) })
      );
    },

    removeTemplate: async (uid, templateId) => {
      if (!uid || !templateId) return null;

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
              'Unable to remove this meal right now. Please try again.'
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
