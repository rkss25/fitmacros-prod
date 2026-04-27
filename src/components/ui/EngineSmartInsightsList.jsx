import { useMemo, useState } from 'react';

import Card from './Card';
import AnalyticsSectionFrame from './AnalyticsSectionFrame';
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
  const [groupExpanded, setGroupExpanded] = useState(defaultExpanded);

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

  return (
    <AnalyticsSectionFrame label={label}>
      {safeInsights.length ? (
        grouped ? (
          <GroupedTodayGuidanceCard
            insights={safeInsights}
            expanded={groupExpanded}
            onToggle={() => setGroupExpanded((current) => !current)}
          />
        ) : (
          <div className={styles.list}>
            {safeInsights.map((insight) => {
              const expanded = !collapsible || openIds.includes(insight.id);

              return (
                <Card key={insight.id} variant="subtle" padding="12px" className={styles.itemCard}>
                  {collapsible ? (
                    <button
                      type="button"
                      className={styles.toggleButton}
                      onClick={() => toggleItem(insight.id)}
                      aria-expanded={expanded}
                    >
                      <InsightHeader insight={insight} />
                    </button>
                  ) : (
                    <InsightHeader insight={insight} />
                  )}

                  {expanded ? (
                    <div className={styles.content}>
                      <div className={styles.bodyText}>{insight.description}</div>
                    </div>
                  ) : null}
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

function GroupedTodayGuidanceCard({ insights = [], expanded = false, onToggle = () => {} }) {
  const summary = insights[0] || null;
  const detailLines = insights
    .map((item, index) => ({
      id: item.id,
      title: index === 0 ? null : item.title || null,
      description: index === 0 ? item.description : item.description || item.title,
      tone: item.tone || 'info',
    }))
    .filter((item) => item.description);

  if (!summary) {
    return null;
  }

  return (
    <Card variant="subtle" padding="0" className={styles.groupedCard}>
      <button type="button" className={styles.groupToggle} onClick={onToggle} aria-expanded={expanded}>
        <div className={styles.groupHeaderTitle}>{summary.title}</div>
        <span className={getToneBadgeClassName(summary)}>{getToneLabel(summary.tone, summary.statusLabel)}</span>
      </button>

      {expanded ? (
        <div className={styles.groupedBody}>
          {detailLines.map((item) => (
            <div key={item.id} className={styles.groupedRow}>
              {item.title ? (
                <div className={styles.groupedRowContent}>
                  <div className={styles.groupedRowTitle}>{item.title}</div>
                  <div className={styles.groupedRowText}>{item.description}</div>
                </div>
              ) : (
                <div className={styles.groupedRowText}>{item.description}</div>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

function InsightHeader({ insight }) {
  return (
    <div className={styles.itemHeader}>
      <div className={styles.title}>{insight.title}</div>
      <span className={getToneBadgeClassName(insight)}>{getToneLabel(insight.tone, insight.statusLabel)}</span>
    </div>
  );
}

function getToneLabel(tone, statusLabel) {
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

function getToneBadgeClassName(insight = {}) {
  const tone = insight?.tone;
  const statusLabel = insight?.statusLabel;
  const insightId = String(insight?.id || '');

  if (!statusLabel) {
    if (insightId.includes('consistency')) {
      return classNames(styles.badge, styles.badgeConsistency);
    }

    if (insightId.includes('adherence')) {
      return classNames(styles.badge, styles.badgeAdherence);
    }
  }

  if (statusLabel) {
    if (statusLabel === 'On track' || statusLabel === 'On target') {
      return classNames(styles.badge, styles.badgeStatusOnTrack);
    }

    if (statusLabel === 'Closed' || statusLabel === 'Done') {
      return classNames(styles.badge, styles.badgeStatusClosed);
    }

    if (statusLabel === 'Over') {
      return classNames(styles.badge, styles.badgeStatusOver);
    }

    if (statusLabel === 'Under') {
      return classNames(styles.badge, styles.badgeStatusUnder);
    }

    if (statusLabel === 'Watch') {
      return classNames(styles.badge, styles.badgeStatusWatch);
    }

    return classNames(styles.badge, styles.badgeStatusFallback);
  }

  if (tone === 'positive') {
    return classNames(styles.badge, styles.badgeTonePositive);
  }

  if (tone === 'warning') {
    return classNames(styles.badge, styles.badgeToneWarning);
  }

  if (tone === 'info') {
    return classNames(styles.badge, styles.badgeToneInfo);
  }

  return classNames(styles.badge, styles.badgeToneNeutral);
}

function classNames(...values) {
  return values.filter(Boolean).join(' ');
}
