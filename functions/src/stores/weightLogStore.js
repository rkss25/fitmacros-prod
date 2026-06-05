import { create } from 'zustand';

import { normalizeWeightLog, sortWeightLogs } from '../domain/weightLogs';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';

const DEFAULT_WEIGHT_LOG_LIMIT = 90;

export const useWeightLogStore = create((set, get) => ({
  weightLogs: [],
  weightLogsLoading: false,
  weightLogSaving: false,
  weightLogError: '',
  weightLogsLastFetchedAt: 0,

  clearWeightLogError: () =>
    safeSetStoreState(
      set,
      { weightLogError: '' },
      {
        storeName: 'weightLogStore',
        actionName: 'clear_weight_log_error',
      }
    ),

  loadWeightLogs: async (uid, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const quiet = Boolean(options?.quiet || options?.prefetch);
    const limit = Number(options?.limit || DEFAULT_WEIGHT_LOG_LIMIT);
    const hasCachedLogs = get().weightLogs.length > 0;

    if (!force && hasCachedLogs) {
      return get().weightLogs;
    }

    if (!quiet) {
      safeSetStoreState(
        set,
        { weightLogsLoading: true, weightLogError: '' },
      {
        storeName: 'weightLogStore',
          actionName: 'load_weight_logs_start',
        }
      );
    }

    try {
      const { listWeightLogs } = await import('../lib/firebase/weightLogRepo');
      const logs = sortWeightLogs(await listWeightLogs(uid, { limit }));

      safeSetStoreState(
        set,
        {
          weightLogs: logs,
          weightLogsLoading: quiet ? get().weightLogsLoading : false,
          weightLogError: '',
          weightLogsLastFetchedAt: Date.now(),
        },
        {
          storeName: 'weightLogStore',
          actionName: quiet
            ? 'load_weight_logs_background_success'
            : 'load_weight_logs_success',
        }
      );

      return logs;
    } catch (error) {
      reportError(error, {
        area: 'weight_logs',
        action: quiet ? 'load_weight_logs_background' : 'load_weight_logs',
      });

      safeSetStoreState(
        set,
        {
          weightLogsLoading: quiet ? get().weightLogsLoading : false,
          weightLogError: quiet
            ? get().weightLogError
            : getUserFacingNetworkMessage(
                error,
                'Unable to load your weight history right now.'
              ),
        },
        {
          storeName: 'weightLogStore',
          actionName: quiet
            ? 'load_weight_logs_background_failure'
            : 'load_weight_logs_failure',
        }
      );

      return [];
    }
  },

  saveWeightLog: async (uid, logInput = {}) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { weightLogSaving: true, weightLogError: '' },
      {
        storeName: 'weightLogStore',
        actionName: 'save_weight_log_start',
      }
    );

    try {
      const { saveWeightLog } = await import('../lib/firebase/weightLogRepo');
      const savedLog = normalizeWeightLog(await saveWeightLog(uid, logInput));

      safeSetStoreState(
        set,
        (state) => ({
          weightLogs: savedLog
            ? sortWeightLogs([
                savedLog,
                ...state.weightLogs.filter((log) => log.dayId !== savedLog.dayId),
              ])
            : state.weightLogs,
          weightLogSaving: false,
          weightLogError: '',
          weightLogsLastFetchedAt: Date.now(),
        }),
        {
          storeName: 'weightLogStore',
          actionName: 'save_weight_log_success',
        }
      );

      return savedLog;
    } catch (error) {
      reportError(error, {
        area: 'weight_logs',
        action: 'save_weight_log',
      });

      safeSetStoreState(
        set,
        {
          weightLogSaving: false,
          weightLogError: getUserFacingNetworkMessage(
            error,
            'Unable to save your weight log right now.'
          ),
        },
        {
          storeName: 'weightLogStore',
          actionName: 'save_weight_log_failure',
        }
      );

      return null;
    }
  },

  clearWeightLogs: () =>
    safeSetStoreState(
      set,
      {
        weightLogs: [],
        weightLogsLoading: false,
        weightLogSaving: false,
        weightLogError: '',
        weightLogsLastFetchedAt: 0,
      },
      {
        storeName: 'weightLogStore',
        actionName: 'clear_weight_logs',
      }
    ),
}));
