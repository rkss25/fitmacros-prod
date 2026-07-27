import { useEffect, useMemo } from 'react';

import EngineSmartInsightsList from '../../../components/ui/EngineSmartInsightsList';
import { buildInsightsAnalysisModel } from '../lib/insightsAnalysis';
import { trackBrainSurfaceSuppression } from '../../../lib/observability/brainTelemetry';

export default function InsightsSmartSection({
  historyDays = [],
  activeTarget = null,
  range = null,
  engineOutput = null,
}) {
  const analysisModel = useMemo(() => {
    return buildInsightsAnalysisModel({
      historyDays,
      activeTarget,
      range,
      engineOutput,
    });
  }, [activeTarget, engineOutput, historyDays, range]);
  const insights = analysisModel.smartCards;

  useEffect(() => {
    trackBrainSurfaceSuppression('insights', analysisModel.guidanceSuppression);
  }, [analysisModel.guidanceSuppression]);

  return (
    <EngineSmartInsightsList
      label="ANALYSIS"
      insights={insights}
      emptyTitle="No analysis yet"
      emptyDescription="Keep logging in this range to unlock calorie, macro, behaviour, and adaptive analysis."
      hideWhenEmpty={false}
      grouped
      defaultExpanded
    />
  );
}
