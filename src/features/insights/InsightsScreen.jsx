import { useEffect, useState } from 'react';

import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useHistoryDays,
  useLoadHistoryDaysAction,
} from '../../stores/dailyLogStore.selectors';
import { useLoadWeightLogsAction } from '../../stores/weightLogStore.selectors';
import { useLoadProgramPhasesAction } from '../../stores/programPhaseStore.selectors';
import { getTodayKey } from '../../lib/utils/date';
import { getInclusiveDayCount } from '../../lib/utils/dateRange';
import { useEngineTargetState } from '../../stores/targetStore.selectors';
import { useCoreEngineOutput } from '../../stores/coreEngine.selectors';
import { featureKeys } from '../../domain/features';
import PremiumFeatureGate from '../../components/premium/PremiumFeatureGate';
import InsightsHighlightsSection from './components/InsightsHighlightsSection';
import InsightsRangeToolbar from './components/InsightsRangeToolbar';
import InsightsTrendsSection from './components/InsightsTrendsSection';
import InsightsSmartSection from './components/InsightsSmartSection';

import screenStyles from '../../components/layout/ScreenScaffold.module.css';

export default function InsightsScreen() {
  const user = useAuthUser();
  const historyDays = useHistoryDays();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadWeightLogs = useLoadWeightLogsAction();
  const loadProgramPhases = useLoadProgramPhasesAction();
  const targetState = useEngineTargetState();
  const [activeRange, setActiveRange] = useState(null);
  const engineOutput = useCoreEngineOutput({
    dateRange: activeRange,
    todayKey: activeRange?.endDate || getTodayKey(),
  });

  useEffect(() => {
    if (!user?.uid || !activeRange?.startDate || !activeRange?.endDate) {
      return;
    }

    const dayCount = getInclusiveDayCount(activeRange.startDate, activeRange.endDate);

    loadHistoryDays(user.uid, dayCount, {
      startDayKey: activeRange.startDate,
      endDayKey: activeRange.endDate,
    });
    loadWeightLogs(user.uid, {
      limit: Math.max(dayCount + 14, 30),
    });
    loadProgramPhases(user.uid);
  }, [
    activeRange?.endDate,
    activeRange?.startDate,
    loadHistoryDays,
    loadProgramPhases,
    loadWeightLogs,
    user?.uid,
  ]);

  return (
    <section className={screenStyles.page}>
      <div className={screenStyles.stickyRegion}>
        <div className={screenStyles.stickyPanel}>
          <InsightsRangeToolbar onRangeChange={setActiveRange} />
        </div>
      </div>

      <div className={screenStyles.sections}>
        <InsightsHighlightsSection
          historyDays={historyDays}
          activeTarget={targetState.active}
          range={activeRange}
        />

        <PremiumFeatureGate
          featureKey={featureKeys.charts}
          source="insights-charts"
          title="Charts"
          description="Unlock deeper chart views, trend movement, and consistency patterns with Premium."
          fallbackTab="dashboard"
        >
          <InsightsTrendsSection
            historyDays={historyDays}
            activeTarget={targetState.active}
            range={activeRange}
            physiology={engineOutput?.physiology}
          />
        </PremiumFeatureGate>

        <PremiumFeatureGate
          featureKey={featureKeys.advancedInsights}
          source="insights-analysis"
          title="Advanced insights"
          description="Unlock deeper nutrition trends, adherence patterns, and consistency signals with Premium."
          fallbackTab="dashboard"
        >
          <InsightsSmartSection
            historyDays={historyDays}
            activeTarget={targetState.active}
            range={activeRange}
            engineOutput={engineOutput}
          />
        </PremiumFeatureGate>
      </div>
    </section>
  );
}
