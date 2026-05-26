import { useMemo } from 'react';

import HighlightsSection from '../../../components/ui/HighlightsSection';
import { appIcons } from '../../../components/ui/appIcons';
import { buildInsightsHighlightCards } from '../lib/insightsViewModel';

export default function InsightsHighlightsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
}) {
  const highlightCards = useMemo(() => {
    return buildInsightsHighlightCards({
      historyDays,
      activeTarget,
      range,
    });
  }, [activeTarget, historyDays, range]);

  return (
    <HighlightsSection
      icon={appIcons.dashboard.guidance}
      title="Highlights"
      metaText="Range signals from logged days."
      items={highlightCards}
    />
  );
}
