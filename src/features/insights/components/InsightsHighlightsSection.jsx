import { useEffect, useMemo, useState } from 'react';

import Card from '../../../components/ui/Card';
import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import { getAnalyticsWidgetSlotStyle } from '../../../components/ui/analyticsSurfacePrimitives';
import { buildInsightsHighlightCards } from '../lib/insightsViewModel';

import styles from './InsightsHighlightsSection.module.css';

export default function InsightsHighlightsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
}) {
  const [columns, setColumns] = useState(() => getGridColumnCount());

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleResize = () => setColumns(getGridColumnCount());
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const highlightCards = useMemo(() => {
    return buildInsightsHighlightCards({
      historyDays,
      activeTarget,
      range,
    });
  }, [activeTarget, historyDays, range]);

  return (
    <AnalyticsSectionFrame label="Highlights">
      <div className={styles.grid}>
        {highlightCards.map((card) => (
          <Card
            key={card.id}
            variant="subtle"
            padding="12px"
            style={getAnalyticsWidgetSlotStyle(columns)}
          >
            <div className={styles.topRow}>
              <div className={styles.labelWrap}>
                <span className={styles.label}>{card.title}</span>
              </div>
              <span className={styles.badge} style={getStatusBadgeStyle(card.status)}>{card.status}</span>
            </div>

            <div className={styles.valueBlock}>
              <div className={styles.valueText}>{card.value}</div>
              <div className={styles.secondaryText}>
                {card.subtitle}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </AnalyticsSectionFrame>
  );
}

function getGridColumnCount() {
  if (typeof window === 'undefined') {
    return 4;
  }

  if (window.innerWidth >= 760) {
    return 4;
  }

  return 2;
}

function getStatusBadgeStyle(status) {
  const tone = getStatusTone(status);

  return {
    '--insights-highlight-badge-color': tone.color,
    '--insights-highlight-badge-border': tone.borderColor,
    '--insights-highlight-badge-background': tone.background,
  };
}

function getStatusTone(status) {
  if (status === 'Good' || status === 'Stable') {
    return {
      color: 'var(--success, #16a34a)',
      borderColor:
        'color-mix(in srgb, var(--success, #16a34a) 22%, var(--divider))',
      background:
        'color-mix(in srgb, var(--success, #16a34a) 10%, transparent)',
    };
  }

  if (status === 'Caution' || status === 'Up') {
    return {
      color: 'var(--warning, #ca8a04)',
      borderColor:
        'color-mix(in srgb, var(--warning, #ca8a04) 22%, var(--divider))',
      background:
        'color-mix(in srgb, var(--warning, #ca8a04) 10%, transparent)',
    };
  }

  if (status === 'Poor') {
    return {
      color: 'var(--danger, #dc2626)',
      borderColor:
        'color-mix(in srgb, var(--danger, #dc2626) 22%, var(--divider))',
      background: 'color-mix(in srgb, var(--danger, #dc2626) 10%, transparent)',
    };
  }

  if (status === 'Down') {
    return {
      color: 'var(--text-secondary)',
      borderColor:
        'color-mix(in srgb, var(--text-secondary) 18%, var(--divider))',
      background: 'color-mix(in srgb, var(--text-secondary) 8%, transparent)',
    };
  }

  return {
    color: 'var(--text-muted)',
    borderColor: 'var(--divider)',
    background: 'color-mix(in srgb, var(--text) 6%, transparent)',
  };
}
