export function createTemplateReadActions({ set, get, deps }) {
  const {
    listTemplates,
    trackEvent,
    analyticsEvents,
    reportError,
    getUserFacingNetworkMessage,
    safeSetStoreState,
  } = deps;

  return {
    loadTemplates: async (uid) => {
      if (!uid) return [];

      safeSetStoreState(
        set,
        { templatesLoading: true, templateError: '' },
        {
          storeName: 'templateStore',
          actionName: 'load_templates_start',
        }
      );

      try {
        const templates = await listTemplates(uid);

        safeSetStoreState(
          set,
          {
            templates,
            templatesLoading: false,
            templateError: '',
          },
          {
            storeName: 'templateStore',
            actionName: 'load_templates_success',
          }
        );

        trackEvent(analyticsEvents.templatesLoaded, {
          templateCount: templates.length,
        });

        return templates;
      } catch (error) {
        reportError(error, {
          area: 'templates',
          action: 'load_templates',
        });

        safeSetStoreState(
          set,
          {
            templatesLoading: false,
            templateError: getUserFacingNetworkMessage(
              error,
              'Unable to load your meal library right now.'
            ),
          },
          {
            storeName: 'templateStore',
            actionName: 'load_templates_failure',
          }
        );

        return [];
      }
    },
  };
}
