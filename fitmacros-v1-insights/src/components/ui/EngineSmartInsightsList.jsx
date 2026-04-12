import { useMemo, useState } from 'react';

import Card from './Card';
import AnalyticsSectionFrame from './AnalyticsSectionFrame';
import { analyticsWidgetChromeStyles } from './analyticsSurfacePrimitives';
import { typography } from '../../styles/typography';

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
          <div style={listStyle}>
            {safeInsights.map((insight) => {
              const expanded = !collapsible || openIds.includes(insight.id);

              return (
                <Card key={insight.id} variant="subtle" padding="12px" style={itemStyle}>
                  {collapsible ? (
                    <button
                      type="button"
                      style={toggleButtonStyle}
                      onClick={() => toggleItem(insight.id)}
                      aria-expanded={expanded}
                    >
                      <InsightHeader insight={insight} />
                    </button>
                  ) : (
                    <InsightHeader insight={insight} />
                  )}

                  {expanded ? (
                    <div style={contentStyle}>
                      <div style={bodyTextStyle}>{insight.description}</div>
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <div style={emptyStateStyle}>
          <div style={titleStyle}>{emptyTitle}</div>
          <div style={bodyTextStyle}>{emptyDescription}</div>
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
    <Card variant="subtle" padding="0" style={groupedCardStyle}>
      <button type="button" style={groupToggleStyle} onClick={onToggle} aria-expanded={expanded}>
        <div style={groupHeaderTitleStyle}>{summary.title}</div>
        <span style={getToneBadgeStyle(summary)}>{getToneLabel(summary.tone, summary.statusLabel)}</span>
      </button>

      {expanded ? (
        <div style={groupedBodyStyle}>
          {detailLines.map((item, index) => (
            <div
              key={item.id}
              style={{
                ...groupedRowStyle,
                borderTop: index === 0 ? '1px solid var(--divider)' : groupedRowStyle.borderTop,
              }}
            >
              {item.title ? (
                <div style={groupedRowContentStyle}>
                  <div style={groupedRowTitleStyle}>{item.title}</div>
                  <div style={groupedRowTextStyle}>{item.description}</div>
                </div>
              ) : (
                <div style={groupedRowTextStyle}>{item.description}</div>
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
    <div style={itemHeaderStyle}>
      <div style={titleStyle}>{insight.title}</div>
      <span style={getToneBadgeStyle(insight)}>{getToneLabel(insight.tone, insight.statusLabel)}</span>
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

function getToneBadgeStyle(insight = {}) {
  const baseStyle = analyticsWidgetChromeStyles.badge;
  const tone = insight?.tone;
  const statusLabel = insight?.statusLabel;
  const insightId = String(insight?.id || '');

  if (!statusLabel) {
    if (insightId.includes('consistency')) {
      return {
        ...baseStyle,
        color: 'var(--insight-consistency, #14b8a6)',
        borderColor: 'color-mix(in srgb, var(--insight-consistency, #14b8a6) 24%, var(--divider))',
        background: 'color-mix(in srgb, var(--insight-consistency, #14b8a6) 12%, transparent)',
      };
    }

    if (insightId.includes('adherence')) {
      return {
        ...baseStyle,
        color: 'var(--insight-adherence, #8b5cf6)',
        borderColor: 'color-mix(in srgb, var(--insight-adherence, #8b5cf6) 24%, var(--divider))',
        background: 'color-mix(in srgb, var(--insight-adherence, #8b5cf6) 12%, transparent)',
      };
    }
  }

  // Status-specific badge colors for summary cards
  if (statusLabel) {
    if (statusLabel === 'On track' || statusLabel === 'On target') {
      return {
        ...baseStyle,
        color: 'var(--success, #16a34a)',
        borderColor: 'color-mix(in srgb, var(--success, #16a34a) 22%, var(--divider))',
        background: 'color-mix(in srgb, var(--success, #16a34a) 10%, transparent)',
      };
    }
    if (statusLabel === 'Closed' || statusLabel === 'Done') {
      return {
        ...baseStyle,
        color: 'var(--text-secondary)',
        borderColor: 'color-mix(in srgb, var(--text-secondary) 22%, var(--divider))',
        background: 'color-mix(in srgb, var(--text-secondary) 10%, transparent)',
      };
    }
    if (statusLabel === 'Over') {
      return {
        ...baseStyle,
        color: 'var(--danger, #dc2626)',
        borderColor: 'color-mix(in srgb, var(--danger, #dc2626) 22%, var(--divider))',
        background: 'color-mix(in srgb, var(--danger, #dc2626) 10%, transparent)',
      };
    }
    if (statusLabel === 'Under') {
      return {
        ...baseStyle,
        color: 'var(--warning, #ca8a04)',
        borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 22%, var(--divider))',
        background: 'color-mix(in srgb, var(--warning, #ca8a04) 10%, transparent)',
      };
    }
    if (statusLabel === 'Watch') {
      return {
        ...baseStyle,
        color: 'var(--warning, #ca8a04)',
        borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 22%, var(--divider))',
        background: 'color-mix(in srgb, var(--warning, #ca8a04) 10%, transparent)',
      };
    }
    // Fallback for any other statusLabel
    return {
      ...baseStyle,
      color: 'var(--text-secondary)',
      borderColor: 'color-mix(in srgb, var(--text-secondary) 18%, var(--divider))',
      background: 'color-mix(in srgb, var(--text-secondary) 8%, transparent)',
    };
  }

  if (tone === 'positive') {
    return {
      ...baseStyle,
      color: 'var(--success, #16a34a)',
      borderColor: 'color-mix(in srgb, var(--success, #16a34a) 22%, var(--divider))',
      background: 'color-mix(in srgb, var(--success, #16a34a) 10%, transparent)',
    };
  }

  if (tone === 'warning') {
    return {
      ...baseStyle,
      color: 'var(--danger, #dc2626)',
      borderColor: 'color-mix(in srgb, var(--danger, #dc2626) 22%, var(--divider))',
      background: 'color-mix(in srgb, var(--danger, #dc2626) 10%, transparent)',
    };
  }

  if (tone === 'info') {
    return {
      ...baseStyle,
      color: 'var(--text-secondary)',
      borderColor: 'color-mix(in srgb, var(--text-secondary) 18%, var(--divider))',
      background: 'color-mix(in srgb, var(--text-secondary) 8%, transparent)',
    };
  }

  return {
    ...baseStyle,
    color: 'var(--warning, #ca8a04)',
    borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 22%, var(--divider))',
    background: 'color-mix(in srgb, var(--warning, #ca8a04) 10%, transparent)',
  };
}

const listStyle = {
  display: 'grid',
  gap: 12,
};

const itemStyle = {
  display: 'grid',
  gap: 8,
};

const itemHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

const titleStyle = {
  ...typography.rowTitle,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--type-color-list-primary)',
};

const bodyTextStyle = {
  ...typography.rowMeta,
  fontSize: '12px',
  lineHeight: 1.45,
  color: 'var(--type-color-list-secondary)',
};

const emptyStateStyle = {
  display: 'grid',
  gap: 4,
};

const toggleButtonStyle = {
  display: 'grid',
  gap: 8,
  width: '100%',
  border: 'none',
  background: 'transparent',
  padding: 0,
  textAlign: 'left',
  cursor: 'pointer',
};

const contentStyle = {
  display: 'grid',
  gap: 6,
};

const groupedCardStyle = {
  overflow: 'hidden',
};

const groupToggleStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'center',
  gap: 12,
  width: '100%',
  border: 'none',
  background: 'transparent',
  padding: '16px',
  cursor: 'pointer',
  textAlign: 'left',
};

const groupHeaderTitleStyle = {
  ...typography.rowTitle,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--type-color-list-primary)',
};

const groupedBodyStyle = {
  display: 'grid',
};

const groupedRowStyle = {
  display: 'grid',
  alignItems: 'start',
  gap: 12,
  padding: '14px 16px',
  borderTop: '1px solid var(--divider)',
};

const groupedRowTextStyle = {
  ...typography.rowMeta,
  fontSize: '12px',
  lineHeight: 1.45,
  color: 'var(--type-color-list-secondary)',
};

const groupedRowContentStyle = {
  display: 'grid',
  gap: 4,
};

const groupedRowTitleStyle = {
  ...typography.rowTitle,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--type-color-list-primary)',
};

