import { useEffect, useState } from 'react';

import {
  pageLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useHistoryDays,
  useLoadHistoryDaysAction,
} from '../../stores/dailyLogStore.selectors';
import { getTodayKey } from '../../lib/utils/date';
import { getInclusiveDayCount } from '../../lib/utils/dateRange';
import { useEngineTargetState } from '../../stores/targetStore.selectors';
import { useCoreEngineOutput } from '../../stores/coreEngine.selectors';
import InsightsHighlightsSection from './components/InsightsHighlightsSection';
import InsightsRangeToolbar from './components/InsightsRangeToolbar';
import InsightsTrendsSection from './components/InsightsTrendsSection';
import InsightsSmartSection from './components/InsightsSmartSection';


export default function InsightsScreen() {
  const user = useAuthUser();
  const historyDays = useHistoryDays();
  const loadHistoryDays = useLoadHistoryDaysAction();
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
      force: true,
      startDayKey: activeRange.startDate,
      endDayKey: activeRange.endDate,
    });
  }, [
    activeRange?.endDate,
    activeRange?.startDate,
    loadHistoryDays,
    user?.uid,
  ]);

  return (
    <section style={pageLayoutStyle}>
      <InsightsRangeToolbar onRangeChange={setActiveRange} />

      <div style={sectionsLayoutStyle}>
        <InsightsHighlightsSection
          historyDays={historyDays}
          activeTarget={targetState.active}
          range={activeRange}
        />

        <InsightsTrendsSection
          historyDays={historyDays}
          activeTarget={targetState.active}
          range={activeRange}
        />

        <InsightsSmartSection
          historyDays={historyDays}
          activeTarget={targetState.active}
          range={activeRange}
          engineOutput={engineOutput}
        />
      </div>
    </section>
  );
}
