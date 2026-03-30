import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import Card from '../../../components/ui/Card';
import CenteredModalOverlay from '../../../components/ui/CenteredModalOverlay';
import { sectionEyebrowTextStyle } from '../../../components/layout/screenLayout';
import { typography } from '../../../styles/typography';
import {
  buildDashboardHighlightWidgets,
  DASHBOARD_HIGHLIGHT_STORAGE_KEY,
  DASHBOARD_HIGHLIGHT_WIDGET_LIMIT,
  DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS,
  getHighlightWidgetCatalog,
  sanitizeActiveHighlightWidgetIds,
} from '../lib/highlightsWidgets';

const highlightsWidgetCatalog = getHighlightWidgetCatalog();

export default function HighlightsSection({ todayTotals, activeTarget }) {
  const [activeWidgetIds, setActiveWidgetIds] = useState(() => [...DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS]);
  const [manageOpen, setManageOpen] = useState(false);
  const [columns, setColumns] = useState(() => getGridColumnCount());

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    try {
      const rawValue = window.localStorage.getItem(DASHBOARD_HIGHLIGHT_STORAGE_KEY);
      if (rawValue) {
        const parsed = JSON.parse(rawValue);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setActiveWidgetIds(sanitizeActiveHighlightWidgetIds(parsed));
        }
      }
    } catch {
      // ignore storage parse failure
    }

    const handleResize = () => setColumns(getGridColumnCount());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(
        DASHBOARD_HIGHLIGHT_STORAGE_KEY,
        JSON.stringify(activeWidgetIds)
      );
    } catch {
      // ignore storage write failure
    }
  }, [activeWidgetIds]);

  const activeWidgets = useMemo(
    () =>
      buildDashboardHighlightWidgets({
        totals: todayTotals,
        target: activeTarget,
        activeWidgetIds,
      }),
    [activeTarget, activeWidgetIds, todayTotals]
  );

  const shouldShowPlaceholder =
    activeWidgets.length > 0 && activeWidgets.length % columns !== 0;

  return (
    <section style={sectionWrapStyle}>
      <div style={headerRowStyle}>
        <div style={sectionEyebrowTextStyle}>HIGHLIGHTS</div>
        <button
          type="button"
          style={manageActionStyle}
          onClick={() => setManageOpen(true)}
        >
          Manage
        </button>
      </div>

      <div style={gridStyle}>
        {activeWidgets.map((widget) => (
          <HighlightWidgetCard key={widget.id} widget={widget} columns={columns} />
        ))}

        {shouldShowPlaceholder ? (
          <button
            type="button"
            style={placeholderCardStyle(columns)}
            onClick={() => setManageOpen(true)}
            aria-label="Add highlight widget"
          >
            <Plus size={18} strokeWidth={1.8} />
          </button>
        ) : null}
      </div>

      {manageOpen ? (
        <HighlightsManageModal
          activeWidgetIds={activeWidgetIds}
          onClose={() => setManageOpen(false)}
          onToggle={(widgetId) => {
            setActiveWidgetIds((currentIds) => {
              if (currentIds.includes(widgetId)) {
                return currentIds.filter((id) => id !== widgetId);
              }

              if (currentIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT) {
                return currentIds;
              }

              return sanitizeActiveHighlightWidgetIds([...currentIds, widgetId]);
            });
          }}
        />
      ) : null}
    </section>
  );
}

function HighlightWidgetCard({ widget, columns }) {
  const Icon = widget.icon;

  return (
    <Card variant="subtle" padding="12px" style={widgetCardStyle(columns)}>
      <div style={widgetTopRowStyle}>
        <div style={widgetLabelWrapStyle}>
          <span style={{ ...widgetIconWrapStyle, color: widget.color }}>
            <Icon size={14} strokeWidth={1.9} />
          </span>
          <span style={widgetLabelStyle}>{widget.label}</span>
        </div>

        <span
          style={{
            ...badgeStyle,
            color: widget.badge.color,
            borderColor: widget.badge.borderColor,
            background: widget.badge.background,
          }}
        >
          {widget.badge.label}
        </span>
      </div>

      <div style={chartWrapStyle}>
        <div style={chartInnerStyle}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={widget.chartSegments}
                dataKey="value"
                nameKey="label"
                innerRadius={22}
                outerRadius={31}
                paddingAngle={widget.type === 'composition' ? 1.4 : 0}
                stroke="none"
                isAnimationActive={false}
              >
                {widget.chartSegments.map((segment) => (
                  <Cell
                    key={`${widget.id}-${segment.key}`}
                    fill={segment.fill}
                    fillOpacity={segment.opacity ?? 1}
                  />
                ))}
              </Pie>
              <Tooltip content={<MiniTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={widgetTextStackStyle}>
        <div style={widgetPrimaryTextStyle}>{widget.detailLine}</div>
        <div style={widgetSecondaryTextStyle}>{widget.summaryLine}</div>
      </div>
    </Card>
  );
}

function HighlightsManageModal({ activeWidgetIds, onClose, onToggle }) {
  return (
    <CenteredModalOverlay
      onClose={onClose}
      cardWidth="420px"
      cardPadding="0"
      cardStyle={manageModalCardStyle}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="highlights-manage-title"
        style={manageModalWrapStyle}
      >
        <div style={manageHeaderStyle}>
          <div style={manageHeaderCopyStyle}>
            <div style={sectionEyebrowTextStyle}>HIGHLIGHTS</div>
            <div id="highlights-manage-title" style={manageTitleStyle}>
              Manage widgets
            </div>
            <div style={manageDescriptionStyle}>
              Choose up to 6 widgets. Duplicate widgets are not allowed.
            </div>
          </div>
          <button type="button" style={manageCloseButtonStyle} onClick={onClose}>
            Done
          </button>
        </div>

        <div style={manageListStyle}>
          {highlightsWidgetCatalog.map((widget) => {
            const selected = activeWidgetIds.includes(widget.id);
            const disabled =
              !selected && activeWidgetIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT;
            const Icon = widget.icon;

            return (
              <button
                key={widget.id}
                type="button"
                onClick={() => onToggle(widget.id)}
                disabled={disabled}
                style={manageOptionStyle(selected, disabled)}
              >
                <span style={manageOptionLabelWrapStyle}>
                  <span
                    style={{
                      ...widgetIconWrapStyle,
                      color: widget.color || 'var(--text-secondary, #6b7280)',
                    }}
                  >
                    <Icon size={14} strokeWidth={1.9} />
                  </span>
                  <span style={manageOptionLabelStyle}>{widget.label}</span>
                </span>
                <span style={manageOptionMetaStyle}>
                  {selected ? 'Active' : disabled ? 'Full' : 'Add'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </CenteredModalOverlay>
  );
}

function MiniTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0]?.payload;
  if (!item) {
    return null;
  }

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{item.label}</div>
      <div style={tooltipValueStyle}>{Math.round(Number(item.value || 0))}</div>
    </div>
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

const sectionWrapStyle = {
  display: 'grid',
  gap: 10,
};

const headerRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const manageActionStyle = {
  appearance: 'none',
  background: 'transparent',
  border: 0,
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  fontSize: '12px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--brand, #2563eb)',
};

const gridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};

const widgetCardStyle = (columns) => ({
  display: 'grid',
  gap: 8,
  minHeight: 146,
  flex: `0 0 calc((100% - ${(columns - 1) * 12}px) / ${columns})`,
});

const placeholderCardStyle = (columns) => ({
  ...widgetCardStyle(columns),
  appearance: 'none',
  borderRadius: 'var(--radius-lg)',
  border: '1px dashed color-mix(in srgb, var(--divider) 72%, transparent)',
  background: 'color-mix(in srgb, var(--surface) 92%, transparent)',
  color: 'var(--text-soft-ui)',
  alignItems: 'center',
  justifyItems: 'center',
  cursor: 'pointer',
});

const widgetTopRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

const widgetLabelWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  minWidth: 0,
};

const widgetIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 14,
  height: 14,
  flexShrink: 0,
};

const widgetLabelStyle = {
  ...typography.helper,
  fontSize: '12px',
  color: 'var(--text-secondary)',
};

const badgeStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 22,
  padding: '0 8px',
  borderRadius: 999,
  border: '1px solid var(--divider)',
  fontSize: '10px',
  lineHeight: 1,
  fontWeight: 'var(--font-weight-regular)',
  whiteSpace: 'nowrap',
};

const chartWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 68,
};

const chartInnerStyle = {
  width: 72,
  height: 72,
};

const widgetTextStackStyle = {
  display: 'grid',
  gap: 2,
};

const widgetPrimaryTextStyle = {
  fontSize: '12px',
  lineHeight: 1.35,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-primary)',
};

const widgetSecondaryTextStyle = {
  fontSize: '11px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-secondary)',
};

const manageModalCardStyle = {
  overflow: 'hidden',
};

const manageModalWrapStyle = {
  display: 'grid',
  gap: 0,
};

const manageHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  padding: '16px 16px 12px',
  borderBottom: '1px solid var(--divider)',
};

const manageHeaderCopyStyle = {
  display: 'grid',
  gap: 4,
};

const manageTitleStyle = {
  fontSize: '16px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-primary)',
};

const manageDescriptionStyle = {
  fontSize: '12px',
  lineHeight: 1.45,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-secondary)',
};

const manageCloseButtonStyle = {
  appearance: 'none',
  background: 'transparent',
  border: 0,
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  fontSize: '12px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--brand, #2563eb)',
};

const manageListStyle = {
  display: 'grid',
  gap: 0,
  padding: '6px 0',
};

const manageOptionStyle = (selected, disabled) => ({
  appearance: 'none',
  border: 0,
  background: selected
    ? 'color-mix(in srgb, var(--surface-strong) 85%, white)'
    : 'transparent',
  color: 'inherit',
  width: '100%',
  padding: '12px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.58 : 1,
});

const manageOptionLabelWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
};

const manageOptionLabelStyle = {
  fontSize: '13px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-primary)',
};

const manageOptionMetaStyle = {
  fontSize: '11px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-secondary)',
};

const tooltipStyle = {
  background: 'var(--surface-elevated, #111827)',
  border: '1px solid var(--divider, #374151)',
  borderRadius: 10,
  padding: '8px 10px',
  boxShadow: 'var(--shadow-md)',
};

const tooltipLabelStyle = {
  fontSize: '10px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-secondary, #d1d5db)',
};

const tooltipValueStyle = {
  fontSize: '12px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-primary, #f9fafb)',
};
