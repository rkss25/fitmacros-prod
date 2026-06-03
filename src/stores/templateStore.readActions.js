export function createTemplateReadActions({ set, get, deps }) {
  const {
    listTemplates,
    trackEvent,
    analyticsEvents,
    reportError,
    getUserFacingNetworkMessage,
    safeSetStoreState,
  } = deps;

  const TEMPLATE_CACHE_TTL_MS = 5 * 60 * 1000;

  function isTemplateCacheFresh(timestamp) {
    return (
      Number(timestamp || 0) > 0 &&
      Date.now() - Number(timestamp || 0) < TEMPLATE_CACHE_TTL_MS
    );
  }

  return {
    loadTemplates: async (uid, options = {}) => {
      if (!uid) return [];

      const force = Boolean(options?.force);
      const quiet = Boolean(options?.quiet || options?.prefetch);
      const currentState = get();
      const hasCachedTemplates = Array.isArray(currentState.templates);

      if (
        !force &&
        hasCachedTemplates &&
        isTemplateCacheFresh(currentState.templatesLastFetchedAt)
      ) {
        return currentState.templates;
      }

      if (!quiet) {
        safeSetStoreState(
          set,
          { templatesLoading: true, templateError: '' },
          {
            storeName: 'templateStore',
            actionName: 'load_templates_start',
          }
        );
      }

      try {
        const templates = await listTemplates(uid);

        safeSetStoreState(
          set,
          {
            templates,
            templatesLoading: false,
            templateError: '',
            templatesLastFetchedAt: Date.now(),
          },
          {
            storeName: 'templateStore',
            actionName: quiet
              ? 'load_templates_background_success'
              : 'load_templates_success',
          }
        );

        if (!quiet) {
          trackEvent(analyticsEvents.templatesLoaded, {
            templateCount: templates.length,
          });
        }

        return templates;
      } catch (error) {
        reportError(error, {
          area: 'templates',
          action: quiet ? 'load_templates_background' : 'load_templates',
        });

        safeSetStoreState(
          set,
          {
            templatesLoading: false,
            templateError: quiet
              ? get().templateError
              : getUserFacingNetworkMessage(
                  error,
                  'Unable to load your meal library right now.'
                ),
          },
          {
            storeName: 'templateStore',
            actionName: quiet
              ? 'load_templates_background_failure'
              : 'load_templates_failure',
          }
        );

        return get().templates || [];
      }
    },
  };
}
