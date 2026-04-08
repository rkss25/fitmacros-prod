import { useEffect, useMemo, useState } from 'react';

import Card from '../../../components/ui/Card';
import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import {
  analyticsWidgetChromeStyles,
  getAnalyticsWidgetSlotStyle,
} from '../../../components/ui/analyticsSurfacePrimitives';
import { buildInsightsHighlightCards } from '../lib/insightsViewModel';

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
      <div style={gridStyle}>
        {highlightCards.map((card) => (
          <Card
            key={card.id}
            variant="subtle"
            padding="12px"
            style={getAnalyticsWidgetSlotStyle(columns)}
          >
            <div style={analyticsWidgetChromeStyles.topRow}>
              <div style={analyticsWidgetChromeStyles.labelWrap}>
                <span style={analyticsWidgetChromeStyles.label}>{card.title}</span>
              </div>
              <span style={getStatusBadgeStyle(card.status)}>{card.status}</span>
            </div>

            <div style={valueBlockStyle}>
              <div style={valueTextStyle}>{card.value}</div>
              <div style={analyticsWidgetChromeStyles.secondaryText}>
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
    return 2;
  }

  if (window.innerWidth >= 1160) {
    return 4;
  }

  if (window.innerWidth >= 760) {
    return 3;
  }

  return 2;
}

function getStatusBadgeStyle(status) {
  const tone = getStatusTone(status);

  return {
    ...analyticsWidgetChromeStyles.badge,
    color: tone.color,
    borderColor: tone.borderColor,
    background: tone.background,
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

const gridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};

const valueBlockStyle = {
  display: 'grid',
  alignContent: 'start',
  gap: 8,
  minHeight: 72,
};

const valueTextStyle = {
  fontSize: '24px',
  lineHeight: 1.05,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-primary)',
};
