import { useMemo } from 'react';

import EngineSmartInsightsList from '../../../components/ui/EngineSmartInsightsList';
import { appIcons } from '../../../components/ui/appIcons';
import { buildInsightsAnalysisCards } from '../lib/insightsAnalysis';

export default function InsightsSmartSection({
  historyDays = [],
  activeTarget = null,
  range = null,
  engineOutput = null,
}) {
  const insights = useMemo(() => {
    return buildInsightsAnalysisCards({
      historyDays,
      activeTarget,
      range,
      engineOutput,
    });
  }, [activeTarget, engineOutput, historyDays, range]);

  return (
    <EngineSmartInsightsList
      label="ANALYSIS"
      insights={insights}
      emptyTitle="No analysis yet"
      emptyDescription="Keep logging in this range to unlock calorie, macro, behaviour, and adaptive analysis."
      hideWhenEmpty={false}
      grouped
      defaultExpanded
      groupedIcon={appIcons.insights.analysis}
    />
  );
}
