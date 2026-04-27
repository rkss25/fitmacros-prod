import { useMemo } from 'react';

import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import CalorieHistoryHeroCard from '../../dashboard/components/hero/CalorieHistoryHeroCard';
import MacroTrendHeroCard from '../../dashboard/components/hero/MacroTrendHeroCard';
import InsightsTrendSlideDeck from './InsightsTrendSlideDeck';
import {
  ConsistencyAdherenceCard,
  MacroAdherenceCard,
} from './InsightsTrendMetricCards';

export default function InsightsTrendsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
}) {
  const rangeDays = useMemo(() => {
    if (!range?.startDate || !range?.endDate) return historyDays;
    return (Array.isArray(historyDays) ? historyDays : []).filter((day) => {
      const dayKey = day?.dayId || day?.date;
      return dayKey >= range.startDate && dayKey <= range.endDate;
    });
  }, [historyDays, range]);

  const slides = useMemo(() => [
    {
      key: 'calorie-trend',
      node: (
        <CalorieHistoryHeroCard
          historyDays={rangeDays}
          targetKcal={Number(activeTarget?.kcal || 0)}
          mode="range"
        />
      ),
    },
    {
      key: 'macro-trend',
      node: (
        <MacroTrendHeroCard
          historyDays={rangeDays}
          mode="range"
        />
      ),
    },
    {
      key: 'macro-adherence',
      node: (
        <MacroAdherenceCard
          rangeDays={rangeDays}
          activeTarget={activeTarget}
        />
      ),
    },
    {
      key: 'consistency-adherence',
      node: (
        <ConsistencyAdherenceCard
          rangeDays={rangeDays}
          activeTarget={activeTarget}
        />
      ),
    },
  ], [rangeDays, activeTarget]);

  return (
    <AnalyticsSectionFrame label="TRENDS">
      <InsightsTrendSlideDeck slides={slides} />
    </AnalyticsSectionFrame>
  );
}
