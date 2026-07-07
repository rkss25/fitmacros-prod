import { useMemo, useState } from 'react';

import Card from './Card';
import AnalyticsSectionFrame from './AnalyticsSectionFrame';
import AnalysisStateChip from './AnalysisStateChip';
import GuidanceSummaryCard from './GuidanceSummaryCard';
import { appIcons } from './appIcons';
import TapFeedbackButton from './TapFeedbackButton';
import DisclosureMotion from './DisclosureMotion';
import styles from './EngineSmartInsightsList.module.css';

export default function EngineSmartInsightsList({
  insights = [],
  label = 'GUIDANCE',
  emptyTitle = 'No adaptive guidance yet',
  emptyDescription = 'Keep logging consistently to unlock clearer trend-based guidance.',
  hideWhenEmpty = true,
  collapsible = false,
  openFirstItem = false,
  grouped = false,
  defaultExpanded = false,
}) {
  const safeInsights = useMemo(() => (Array.isArray(insights) ? insights : []), [insights]);
  const defaultOpenIds = useMemo(() => {
    if (!collapsible || !openFirstItem || !safeInsights.length) {
      return [];
    }

    return [safeInsights[0].id];
  }, [collapsible, openFirstItem, safeInsights]);
  const [openIds, setOpenIds] = useState(defaultOpenIds);

  if (!safeInsights.length && hideWhenEmpty) {
    return null;
  }

  const toggleItem = (id) => {
    if (!collapsible) return;

    setOpenIds((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id]
    );
  };

  if (grouped) {
    return (
      <GuidanceSummaryCard
        insights={safeInsights}
        emptyTitle={emptyTitle}
        expandLabel="Expand analysis"
        collapseLabel="Collapse analysis"
        detailsLabel="Analysis details"
        defaultExpanded={defaultExpanded}
      />
    );
  }

  return (
    <AnalyticsSectionFrame label={label} icon={appIcons.dashboard.guidance} metaText="Recommendations from your logged range.">
      {safeInsights.length ? (
        grouped ? (
          <GuidanceSummaryCard
            insights={safeInsights}
            emptyTitle={emptyTitle}
            expandLabel="Expand analysis"
            collapseLabel="Collapse analysis"
            detailsLabel="Analysis details"
            defaultExpanded={defaultExpanded}
          />
        ) : (
          <div className={styles.list}>
            {safeInsights.map((insight) => {
              const expanded = !collapsible || openIds.includes(insight.id);

              return (
                <Card key={insight.id} variant="subtle" padding="12px" className={styles.itemCard}>
                  {collapsible ? (
                    <TapFeedbackButton
                      noPressEffect
                      className={styles.toggleButton}
                      onClick={() => toggleItem(insight.id)}
                      aria-expanded={expanded}
                    >
                      <InsightHeader insight={insight} />
                    </TapFeedbackButton>
                  ) : (
                    <InsightHeader insight={insight} />
                  )}

                  <DisclosureMotion open={expanded} className={styles.contentMotion}>
                    <div className={styles.content}>
                      <div className={styles.bodyText}>{insight.description}</div>
                    </div>
                  </DisclosureMotion>
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.title}>{emptyTitle}</div>
          <div className={styles.bodyText}>{emptyDescription}</div>
        </div>
      )}
    </AnalyticsSectionFrame>
  );
}

function InsightHeader({ insight }) {
  return (
    <div className={styles.itemHeader}>
      <div className={styles.title}>{insight.title}</div>
      <AnalysisStateChip
        label={getAnalysisStateLabel(insight.tone, insight.statusLabel)}
        statusLabel={insight.statusLabel}
        tone={insight.tone}
        insightId={insight.id}
      />
    </div>
  );
}

function getAnalysisStateLabel(tone, statusLabel) {
  if (statusLabel) {
    return statusLabel;
  }

  if (tone === 'positive') {
    return 'On track';
  }

  if (tone === 'warning') {
    return 'Warning';
  }

  if (tone === 'info') {
    return 'Info';
  }

  return 'Neutral';
}
