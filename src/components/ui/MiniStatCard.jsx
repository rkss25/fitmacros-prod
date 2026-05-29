import { useCallback, useEffect, useRef, useState } from 'react';

import styles from './MiniStatCard.module.css';

const VALUE_DRAG_THRESHOLD_PX = 4;
const VALUE_DRAG_RETURN_MS = 180;

export default function MiniStatCard({
  icon: Icon,
  label,
  value,
  className = '',
  style = {},
  valueFirst = false,
}) {
  const rootClassName = [styles.card, valueFirst ? styles.valueFirst : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClassName} style={style} title={getMetricLabel(label, value)}>
      {valueFirst ? (
        <>
          <DraggableValue value={value} />
          <div className={styles.labelRow}>
            {Icon ? (
              <span className={styles.iconWrap}>
                <Icon size={13} strokeWidth={2.85} />
              </span>
            ) : null}
            <span className={styles.label}>{label}</span>
          </div>
        </>
      ) : (
        <>
          <div className={styles.labelRow}>
            {Icon ? (
              <span className={styles.iconWrap}>
                <Icon size={13} strokeWidth={2.85} />
              </span>
            ) : null}
            <span className={styles.label}>{label}</span>
          </div>

          <DraggableValue value={value} />
        </>
      )}
    </div>
  );
}

function DraggableValue({ value }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const dragRef = useRef({
    pointerId: null,
    startX: 0,
    startOffset: 0,
    maxOffset: 0,
    moved: false,
    returnTimer: 0,
  });
  const [dragOffset, setDragOffset] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [dragReturning, setDragReturning] = useState(false);

  const resetDrag = useCallback(() => {
    window.clearTimeout(dragRef.current.returnTimer);
    setDragActive(false);
    setDragReturning(true);
    setDragOffset(0);
    dragRef.current.returnTimer = window.setTimeout(() => {
      setDragReturning(false);
    }, VALUE_DRAG_RETURN_MS);
  }, []);

  const handlePointerDown = useCallback((event) => {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    const viewportEl = viewportRef.current;
    const contentEl = contentRef.current;
    if (!viewportEl || !contentEl) {
      return;
    }

    const maxOffset = Math.max(0, contentEl.scrollWidth - viewportEl.clientWidth);
    if (maxOffset <= 1) {
      return;
    }

    window.clearTimeout(dragRef.current.returnTimer);
    dragRef.current = {
      ...dragRef.current,
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffset: dragOffset,
      maxOffset,
      moved: false,
    };

    setDragReturning(false);
    viewportEl.setPointerCapture?.(event.pointerId);
  }, [dragOffset]);

  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    const delta = drag.startX - event.clientX;
    if (Math.abs(delta) > VALUE_DRAG_THRESHOLD_PX) {
      drag.moved = true;
      setDragActive(true);
    }

    if (!drag.moved) {
      return;
    }

    event.preventDefault();
    setDragOffset(clamp(drag.startOffset + delta, 0, drag.maxOffset));
  }, []);

  const handlePointerEnd = useCallback((event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    viewportRef.current?.releasePointerCapture?.(event.pointerId);
    drag.pointerId = null;

    if (drag.moved) {
      event.preventDefault();
      resetDrag();
    }
  }, [resetDrag]);

  useEffect(() => () => {
    window.clearTimeout(dragRef.current.returnTimer);
  }, []);

  const valueClassName = [
    styles.value,
    dragActive ? styles.valueDragging : '',
    dragReturning ? styles.valueReturning : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={viewportRef}
      className={valueClassName}
      style={{ '--mini-stat-value-offset': dragOffset.toFixed(2) }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <span ref={contentRef} className={styles.valueText}>{value}</span>
    </div>
  );
}

function getMetricLabel(label, value) {
  const labelText = typeof label === 'string' ? label : '';
  const valueText = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  return [labelText, valueText].filter(Boolean).join(': ');
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
