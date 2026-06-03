import {
  getInitialDashboardHeroWidgets,
  getInitialDashboardHighlightWidgets,
  getInitialAccent,
  getInitialDashboardLogExpanded,
  HERO_STORAGE_KEY,
  initialFeedbackState,
  sanitizeActiveHeroWidgetIds,
  sanitizeActiveHighlightWidgetIds,
  syncUserPreferences,
  writeStoredValue,
} from './uiStore.helpers';

export function createUiPreferencesActions(set) {
  return {
    setDashboardLogExpanded: (value) => {
      const nextValue = Boolean(value);
      writeStoredValue('dashboard-log-expanded', String(nextValue));
      set((state) => {
        if (state.dashboardLogExpanded === nextValue) {
          return state;
        }

        return { dashboardLogExpanded: nextValue };
      });
    },

    setDashboardHighlightWidgets: (widgetIds) => {
      const nextWidgetIds = sanitizeActiveHighlightWidgetIds(widgetIds);
      writeStoredValue('dashboard-highlight-widgets', JSON.stringify(nextWidgetIds));

      set((state) => {
        const currentSerialized = JSON.stringify(state.dashboardHighlightWidgets);
        const nextSerialized = JSON.stringify(nextWidgetIds);

        if (currentSerialized === nextSerialized) {
          return state;
        }

        syncUserPreferences({
          heroWidgets: state.dashboardHeroWidgets,
          highlightWidgets: nextWidgetIds,
        });

        return { dashboardHighlightWidgets: nextWidgetIds };
      });
    },

    toggleDashboardHighlightWidget: (widgetId) =>
      set((state) => {
        const currentIds = sanitizeActiveHighlightWidgetIds(
          state.dashboardHighlightWidgets
        );
        const nextIds = currentIds.includes(widgetId)
          ? currentIds.length <= 1
            ? currentIds
            : currentIds.filter((id) => id !== widgetId)
          : sanitizeActiveHighlightWidgetIds([...currentIds, widgetId]);

        writeStoredValue('dashboard-highlight-widgets', JSON.stringify(nextIds));

        if (JSON.stringify(currentIds) === JSON.stringify(nextIds)) {
          return state;
        }

        syncUserPreferences({
          heroWidgets: state.dashboardHeroWidgets,
          highlightWidgets: nextIds,
        });

        return { dashboardHighlightWidgets: nextIds };
      }),

    setDashboardHeroWidgets: (widgetIds) => {
      const nextWidgetIds = sanitizeActiveHeroWidgetIds(widgetIds);
      writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(nextWidgetIds));

      set((state) => {
        const currentSerialized = JSON.stringify(state.dashboardHeroWidgets);
        const nextSerialized = JSON.stringify(nextWidgetIds);

        if (currentSerialized === nextSerialized) {
          return state;
        }

        return { dashboardHeroWidgets: nextWidgetIds };
      });
    },

    toggleDashboardHeroWidget: (widgetId) =>
      set((state) => {
        const currentIds = sanitizeActiveHeroWidgetIds(state.dashboardHeroWidgets);

        if (widgetId === 'calories') return state;

        const nextIds = currentIds.includes(widgetId)
          ? currentIds.filter((id) => id !== widgetId)
          : sanitizeActiveHeroWidgetIds([...currentIds, widgetId]);

        writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(nextIds));

        if (JSON.stringify(currentIds) === JSON.stringify(nextIds)) {
          return state;
        }

        const highlightIds = state.dashboardHighlightWidgets;
        syncUserPreferences({
          heroWidgets: nextIds,
          highlightWidgets: highlightIds,
        });

        return { dashboardHeroWidgets: nextIds };
      }),

    hydrateFromPreferences: (preferences) => {
      if (!preferences) return;

      set((state) => {
        const next = {};

        const firestoreHeroWidgets = preferences.heroWidgets;
        if (Array.isArray(firestoreHeroWidgets) && firestoreHeroWidgets.length > 0) {
          const sanitized = sanitizeActiveHeroWidgetIds(firestoreHeroWidgets);
          const currentSerialized = JSON.stringify(state.dashboardHeroWidgets);
          if (JSON.stringify(sanitized) !== currentSerialized) {
            writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(sanitized));
            next.dashboardHeroWidgets = sanitized;
          }
        }

        const firestoreHighlightWidgets = preferences.highlightWidgets;
        if (Array.isArray(firestoreHighlightWidgets) && firestoreHighlightWidgets.length > 0) {
          const sanitized = sanitizeActiveHighlightWidgetIds(firestoreHighlightWidgets);
          const currentSerialized = JSON.stringify(state.dashboardHighlightWidgets);
          if (JSON.stringify(sanitized) !== currentSerialized) {
            writeStoredValue('dashboard-highlight-widgets', JSON.stringify(sanitized));
            next.dashboardHighlightWidgets = sanitized;
          }
        }

        if (Object.keys(next).length === 0) return state;
        return next;
      });
    },

    setTheme: (theme) =>
      set((state) => {
        const nextTheme = ['system', 'dark', 'light'].includes(theme) ? theme : 'dark';
        if (state.theme === nextTheme) {
          return state;
        }

        writeStoredValue('theme', nextTheme);
        return { theme: nextTheme };
      }),

    toggleTheme: () =>
      set((state) => {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        writeStoredValue('theme', nextTheme);
        return { theme: nextTheme };
      }),

    setAccent: (accent) =>
      set((state) => {
        const nextAccent = ['green', 'blue', 'pink', 'breakfast', 'lunch', 'dinner'].includes(accent) ? accent : accent === 'violet' || accent === 'coral' ? 'pink' : getInitialAccent();
        if (state.accent === nextAccent) {
          return state;
        }

        writeStoredValue('accent', nextAccent);
        return { accent: nextAccent };
      }),

    resetUi: () =>
      set((state) => {
        const nextDashboardLogExpanded = getInitialDashboardLogExpanded();
        const nextDashboardHighlightWidgets = getInitialDashboardHighlightWidgets();
        const nextDashboardHeroWidgets = getInitialDashboardHeroWidgets();

        if (
          state.activeTab === 'dashboard' &&
          state.moreContextScreen == null &&
          state.publicScreen == null &&
          state.dashboardLogExpanded === nextDashboardLogExpanded &&
          JSON.stringify(state.dashboardHighlightWidgets) === JSON.stringify(nextDashboardHighlightWidgets) &&
          JSON.stringify(state.dashboardHeroWidgets) === JSON.stringify(nextDashboardHeroWidgets) &&
          state.feedback.loading.open === false &&
          state.feedback.loading.message === '' &&
          state.feedback.toast.open === false &&
          state.feedback.toast.message === ''
        ) {
          return state;
        }

        return {
          activeTab: 'dashboard',
          moreContextScreen: null,
          publicScreen: null,
          dashboardLogExpanded: nextDashboardLogExpanded,
          dashboardHighlightWidgets: nextDashboardHighlightWidgets,
          dashboardHeroWidgets: nextDashboardHeroWidgets,
          feedback: initialFeedbackState,
        };
      }),
  };
}
