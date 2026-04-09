import { useEffect, useMemo, useState } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import Card from '../../../components/ui/Card';
import {
  analyticsWidgetChromeStyles,
  getAnalyticsWidgetSlotStyle,
} from '../../../components/ui/analyticsSurfacePrimitives';
import { buildDashboardHighlightWidgets } from '../lib/highlightsWidgets';

// Fixed widget set — Protein, Carbs, Fat, Macro Split (Calories is the hero card)
const FIXED_WIDGET_IDS = ['protein-progress', 'carbs-progress', 'fat-progress', 'macro-split'];

export default function HighlightsSection({ todayTotals, activeTarget }) {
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

  const activeWidgets = useMemo(() => {
    return buildDashboardHighlightWidgets({
      totals: todayTotals,
      target: activeTarget,
      activeWidgetIds: FIXED_WIDGET_IDS,
    });
  }, [activeTarget, todayTotals]);

  return (
    <AnalyticsSectionFrame label="HIGHLIGHTS">
      <div style={gridStyle}>
        {activeWidgets.map((widget) => (
          <HighlightWidgetCard
            key={widget.id}
            widget={widget}
            columns={columns}
          />
        ))}
      </div>
    </AnalyticsSectionFrame>
  );
}

function HighlightWidgetCard({ widget, columns }) {
  const Icon = widget.icon;

  return (
    <Card
      variant="subtle"
      padding="12px"
      style={getAnalyticsWidgetSlotStyle(columns)}
    >
      <div style={analyticsWidgetChromeStyles.topRow}>
        <div style={analyticsWidgetChromeStyles.labelWrap}>
          <span style={{ ...analyticsWidgetChromeStyles.iconWrap, color: widget.color }}>
            <Icon size={14} strokeWidth={1.9} />
          </span>
          <span style={analyticsWidgetChromeStyles.label}>{widget.label}</span>
        </div>

        <div style={analyticsWidgetChromeStyles.topMeta}>
          <span
            style={{
              ...analyticsWidgetChromeStyles.badge,
              color: widget.badge.color,
              borderColor: widget.badge.borderColor,
              background: widget.badge.background,
            }}
          >
            {widget.badge.label}
          </span>
        </div>
      </div>

      <div style={analyticsWidgetChromeStyles.chartWrap}>
        <PieChart width={72} height={72}>
          <Pie
            data={widget.chartSegments}
            dataKey="value"
            nameKey="label"
            innerRadius={22}
            outerRadius={31}
            cx={36}
            cy={36}
            paddingAngle={widget.type === 'composition' ? 1.4 : 0}
            stroke="none"
            isAnimationActive
          >
            {widget.chartSegments.map((segment) => (
              <Cell
                key={`${widget.id}-${segment.key}`}
                fill={segment.fill}
                fillOpacity={segment.opacity ?? 1}
              />
            ))}
          </Pie>
        </PieChart>
      </div>

      <div style={analyticsWidgetChromeStyles.textStack}>
        <div style={analyticsWidgetChromeStyles.primaryText}>
          {Array.isArray(widget.detailParts) && widget.detailParts.length
            ? widget.detailParts.map((part) => (
                <span key={part.key} style={{ color: part.color }}>
                  {part.text}
                </span>
              ))
            : widget.detailLine}
        </div>
        <div style={analyticsWidgetChromeStyles.secondaryText}>{widget.summaryLine}</div>
      </div>
    </Card>
  );
}

function getGridColumnCount() {
  if (typeof window === 'undefined') {
    return 4;
  }

  if (window.innerWidth >= 1160) {
    return 4;
  }

  if (window.innerWidth >= 760) {
    return 4;
  }

  return 2;
}

const gridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};
