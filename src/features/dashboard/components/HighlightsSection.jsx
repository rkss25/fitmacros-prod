import { useEffect, useMemo, useRef, useState } from 'react';
import { isLikelyTouchDevice } from '../../../lib/ui/mobileViewport';
import { GripVertical, Plus } from 'lucide-react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../components/ui/Card';
import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import { sectionEyebrowTextStyle } from '../../../components/layout/screenLayout';
import { typography } from '../../../styles/typography';
import {
  useDashboardHighlightWidgets,
  useSetDashboardHighlightWidgetsAction,
} from '../../../stores/uiStore.selectors';
import {
  buildDashboardHighlightWidgets,
  DASHBOARD_HIGHLIGHT_WIDGET_LIMIT,
  getHighlightWidgetCatalog,
  sanitizeActiveHighlightWidgetIds,
} from '../lib/highlightsWidgets';

const WIDGET_CATALOG = getHighlightWidgetCatalog();

export default function HighlightsSection({ todayTotals, activeTarget }) {
  const activeWidgetIds = useDashboardHighlightWidgets();
  const setDashboardHighlightWidgets = useSetDashboardHighlightWidgetsAction();
  const [manageOpen, setManageOpen] = useState(false);
  const [columns, setColumns] = useState(() => getGridColumnCount());
  const [draggingWidgetId, setDraggingWidgetId] = useState(null);
  const [pointerDragEnabled, setPointerDragEnabled] = useState(false);
  const dragPointerIdRef = useRef(null);
  const isTouchLayout = useMemo(() => isLikelyTouchDevice(), []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleResize = () => setColumns(getGridColumnCount());
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !pointerDragEnabled || !draggingWidgetId) {
      return undefined;
    }

    const previousBodyTouchAction = document.body.style.touchAction;
    const previousBodyUserSelect = document.body.style.userSelect;
    const previousBodyOverscrollBehavior = document.body.style.overscrollBehavior;

    document.body.style.touchAction = 'none';
    document.body.style.userSelect = 'none';
    document.body.style.overscrollBehavior = 'none';

    function handlePointerMove(event) {
      if (
        dragPointerIdRef.current != null &&
        event.pointerId != null &&
        event.pointerId !== dragPointerIdRef.current
      ) {
        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const targetElement = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest?.('[data-highlight-widget-id]');

      const targetWidgetId = targetElement?.getAttribute('data-highlight-widget-id');
      if (!targetWidgetId) {
        return;
      }

      setDashboardHighlightWidgets(
        reorderWidgetIds({
          currentIds: activeWidgetIds,
          draggingWidgetId,
          targetWidgetId,
        })
      );
    }

    function handlePointerEnd(event) {
      if (
        dragPointerIdRef.current != null &&
        event.pointerId != null &&
        event.pointerId !== dragPointerIdRef.current
      ) {
        return;
      }

      dragPointerIdRef.current = null;
      setPointerDragEnabled(false);
      setDraggingWidgetId(null);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    return () => {
      document.body.style.touchAction = previousBodyTouchAction;
      document.body.style.userSelect = previousBodyUserSelect;
      document.body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [activeWidgetIds, draggingWidgetId, pointerDragEnabled, setDashboardHighlightWidgets]);

  const activeWidgets = useMemo(() => {
    return buildDashboardHighlightWidgets({
      totals: todayTotals,
      target: activeTarget,
      activeWidgetIds,
    });
  }, [activeTarget, activeWidgetIds, todayTotals]);

  const shouldShowPlaceholder =
    activeWidgets.length > 0 && activeWidgets.length % columns !== 0;

  function toggleWidget(widgetId) {
    const currentIds = sanitizeActiveHighlightWidgetIds(activeWidgetIds);

    if (currentIds.includes(widgetId)) {
      if (currentIds.length <= 1) {
        return;
      }

      setDashboardHighlightWidgets(
        sanitizeActiveHighlightWidgetIds(
          currentIds.filter((currentId) => currentId !== widgetId)
        )
      );
      return;
    }

    if (currentIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT) {
      return;
    }

    setDashboardHighlightWidgets(
      sanitizeActiveHighlightWidgetIds([...currentIds, widgetId])
    );
  }

  function handleWidgetDragStart(widgetId) {
    setDraggingWidgetId(widgetId);
  }

  function handleWidgetDragOver(targetWidgetId) {
    setDashboardHighlightWidgets(
      reorderWidgetIds({
        currentIds: activeWidgetIds,
        draggingWidgetId,
        targetWidgetId,
      })
    );
  }

  function handleWidgetDragEnd() {
    dragPointerIdRef.current = null;
    setPointerDragEnabled(false);
    setDraggingWidgetId(null);
  }

  function handleHandlePointerDown(event, widgetId) {
    if (event.button != null && event.button !== 0) {
      return;
    }

    dragPointerIdRef.current = event.pointerId ?? null;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDraggingWidgetId(widgetId);
    setPointerDragEnabled(true);
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section style={sectionWrapStyle}>
      <div style={headerRowStyle}>
        <div style={sectionEyebrowTextStyle}>HIGHLIGHTS</div>
        <Button
          variant="compactUtility"
          onClick={() => setManageOpen(true)}
          title="Manage highlight widgets"
        >
          Manage
        </Button>
      </div>

      <div style={gridStyle}>
        {activeWidgets.map((widget) => (
          <HighlightWidgetCard
            key={widget.id}
            widget={widget}
            columns={columns}
            isDragging={draggingWidgetId === widget.id}
            onDragStart={() => handleWidgetDragStart(widget.id)}
            onDragOver={() => handleWidgetDragOver(widget.id)}
            onDragEnd={handleWidgetDragEnd}
            onHandlePointerDown={(event) => handleHandlePointerDown(event, widget.id)}
            enableDesktopDrag={!isTouchLayout}
          />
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

      <HighlightsManageComposer
        activeWidgetIds={activeWidgetIds}
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        onToggle={toggleWidget}
      />
    </section>
  );
}

function HighlightWidgetCard({
  widget,
  columns,
  isDragging,
  onDragStart,
  onDragOver,
  onDragEnd,
  onHandlePointerDown,
  enableDesktopDrag,
}) {
  const Icon = widget.icon;

  return (
    <Card
      variant="subtle"
      padding="12px"
      style={widgetCardStyle(columns, isDragging)}
      data-highlight-widget-id={widget.id}
      draggable={enableDesktopDrag}
      onDragStart={enableDesktopDrag ? (event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', widget.id);
        onDragStart();
      } : undefined}
      onDragOver={enableDesktopDrag ? (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        onDragOver();
      } : undefined}
      onDrop={enableDesktopDrag ? (event) => {
        event.preventDefault();
        onDragEnd();
      } : undefined}
      onDragEnd={enableDesktopDrag ? onDragEnd : undefined}
      title="Drag to rearrange"
    >
      <div style={widgetTopRowStyle}>
        <div style={widgetLabelWrapStyle}>
          <span style={{ ...widgetIconWrapStyle, color: widget.color }}>
            <Icon size={14} strokeWidth={1.9} />
          </span>
          <span style={widgetLabelStyle}>{widget.label}</span>
        </div>

        <div style={widgetTopMetaStyle}>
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
          <button
            type="button"
            aria-label={`Reorder ${widget.label}`}
            title="Drag to rearrange"
            onPointerDown={onHandlePointerDown}
            style={dragHandleButtonStyle}
          >
            <span style={dragHintStyle} aria-hidden="true">
              <GripVertical size={13} strokeWidth={1.8} />
            </span>
          </button>
        </div>
      </div>

      <div style={chartWrapStyle}>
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

      <div style={widgetTextStackStyle}>
        <div style={widgetPrimaryTextStyle}>{widget.detailLine}</div>
        <div style={widgetSecondaryTextStyle}>{widget.summaryLine}</div>
      </div>
    </Card>
  );
}

function HighlightsManageComposer({
  activeWidgetIds,
  open,
  onClose,
  onToggle,
}) {
  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Manage widgets"
      subtitle={`Choose up to ${DASHBOARD_HIGHLIGHT_WIDGET_LIMIT} widgets. Rearranging happens directly on the Highlights grid.`}
      variant="config"
      width="460px"
    >
      <div style={manageListStyle}>
        {WIDGET_CATALOG.map((widget) => {
          const isActive = activeWidgetIds.includes(widget.id);
          const isAtMinimum = isActive && activeWidgetIds.length <= 1;
          const isDisabled =
            isAtMinimum || (!isActive && activeWidgetIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT);
          const Icon = widget.icon;

          return (
            <button
              key={widget.id}
              type="button"
              onClick={() => onToggle(widget.id)}
              disabled={isDisabled}
              style={manageOptionStyle(isDisabled)}
            >
              <span style={manageOptionLabelWrapStyle}>
                <span
                  style={{
                    ...widgetIconWrapStyle,
                    color: getCatalogIconColor(widget.id),
                  }}
                >
                  <Icon size={14} strokeWidth={1.9} />
                </span>
                <span style={manageOptionLabelStyle}>{widget.label}</span>
              </span>
              <span style={manageOptionMetaStyle(isActive, isDisabled)}>
                {isAtMinimum ? 'Minimum' : isActive ? 'Active' : isDisabled ? 'Full' : 'Add'}
              </span>
            </button>
          );
        })}
      </div>
    </BottomComposer>
  );
}

function reorderWidgetIds({ currentIds, draggingWidgetId, targetWidgetId }) {
  if (!draggingWidgetId || draggingWidgetId === targetWidgetId) {
    return currentIds;
  }

  const draggingIndex = currentIds.indexOf(draggingWidgetId);
  const targetIndex = currentIds.indexOf(targetWidgetId);

  if (draggingIndex === -1 || targetIndex === -1) {
    return currentIds;
  }

  const nextIds = [...currentIds];
  nextIds.splice(draggingIndex, 1);
  nextIds.splice(targetIndex, 0, draggingWidgetId);
  return nextIds;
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

function getCatalogIconColor(widgetId) {
  if (widgetId === 'calories-progress') return '#FB923C';
  if (widgetId === 'protein-progress') return '#60A5FA';
  if (widgetId === 'carbs-progress') return '#58B368';
  if (widgetId === 'fat-progress') return '#F5C542';
  return 'var(--text-secondary, #6b7280)';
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

const gridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};

const widgetCardStyle = (columns, isDragging) => ({
  display: 'grid',
  gap: 8,
  minHeight: 146,
  flex: `0 0 calc((100% - ${(columns - 1) * 12}px) / ${columns})`,
  cursor: 'grab',
  opacity: isDragging ? 0.58 : 1,
});

const placeholderCardStyle = (columns) => ({
  display: 'grid',
  gap: 8,
  minHeight: 146,
  flex: `0 0 calc((100% - ${(columns - 1) * 12}px) / ${columns})`,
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

const widgetTopMetaStyle = {
  display: 'inline-flex',
  alignItems: 'baseline',
  gap: 6,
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
  lineHeight: 0,
  transform: 'translateY(-2.5px)',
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

const dragHandleButtonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'grab',
  touchAction: 'none',
};

const dragHintStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 20,
  height: 20,
  color: 'var(--text-soft-ui)',
};

const chartWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 72,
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

const manageListStyle = {
  display: 'grid',
  gap: 4,
};

const manageOptionStyle = (disabled) => ({
  appearance: 'none',
  border: '1px solid var(--divider)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface)',
  color: 'inherit',
  width: '100%',
  padding: '12px 14px',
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

const manageOptionMetaStyle = (isActive, isDisabled) => ({
  fontSize: '11px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-regular)',
  color: isActive
    ? 'var(--text-primary)'
    : isDisabled
      ? 'var(--text-muted)'
      : 'var(--text-secondary)',
});

