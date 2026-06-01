import { useRef } from 'react';

export default function DragScrollRegion({
  children,
  style = {},
  contentStyle = {},
  className = '',
  contentClassName = '',
  onRegionRef = null,
}) {
  const wrapRef = useRef(null);
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    startScrollLeft: 0,
    active: false,
  });

  function setWrapNode(node) {
    wrapRef.current = node;
    onRegionRef?.(node);
  }

  function handlePointerDown(event) {
    const element = wrapRef.current;
    if (!element) {
      return;
    }

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: element.scrollLeft,
      active: true,
    };

    element.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    const element = wrapRef.current;
    const drag = dragStateRef.current;

    if (!element || !drag.active) {
      return;
    }

    const deltaX = event.clientX - drag.startX;
    element.scrollLeft = drag.startScrollLeft - deltaX;
  }

  function handlePointerEnd(event) {
    const element = wrapRef.current;
    const drag = dragStateRef.current;

    if (element && drag.pointerId !== null) {
      element.releasePointerCapture?.(event.pointerId);
    }

    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      startScrollLeft: 0,
      active: false,
    };
  }

  return (
    <div
      ref={setWrapNode}
      className={className}
      style={{ ...dragWrapStyle, ...style }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
    >
      <div className={contentClassName} style={{ ...dragContentStyle, ...contentStyle }}>{children}</div>
    </div>
  );
}

const dragWrapStyle = {
  overflowX: 'auto',
  overflowY: 'hidden',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'pan-x',
  cursor: 'grab',
  userSelect: 'none',
};

const dragContentStyle = {
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(132px, 1fr)',
  gap: 8,
};

// FILE: /src/components/ui/DragScrollRegion.jsx
