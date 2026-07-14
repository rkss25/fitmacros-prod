import { useMemo } from 'react';

import { buildInsightsTrendCards } from '../lib/insightsViewModel';
import InsightsTrendSlideDeck from './InsightsTrendSlideDeck';
import { InsightsChartCard } from './InsightsTrendMetricCards';

export default function InsightsTrendsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
  physiology = null,
}) {
  const trendCards = useMemo(() => buildInsightsTrendCards({
    historyDays,
    activeTarget,
    range,
    physiology,
  }), [activeTarget, historyDays, physiology, range]);

  const slides = useMemo(() => trendCards.map((card) => ({
    key: card.id,
    node: <InsightsChartCard card={card} />,
  })), [trendCards]);

  return <InsightsTrendSlideDeck slides={slides} />;
}
