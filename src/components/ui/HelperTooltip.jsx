import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

import styles from './HelperTooltip.module.css';

const VIEWPORT_GUTTER = 8;
const TOOLTIP_OFFSET = 8;

export function HelperTooltipLabel({
  text,
  tooltip = '',
  content = null,
  ariaLabel = '',
  size = 13,
  gap = 4,
  style = {},
  textStyle = {},
  align = 'right',
  maxWidth = 220,
}) {
  const labelStyle = {
    '--helper-tooltip-label-gap': `${gap}px`,
    ...style,
  };

  if (!tooltip && (content === null || content === undefined)) {
    return (
      <span className={styles.labelWrap} style={labelStyle}>
        <span style={textStyle}>{text}</span>
      </span>
    );
  }

  return (
    <span className={styles.labelWrap} style={labelStyle}>
      <span style={textStyle}>{text}</span>
      <HelperTooltip
        text={tooltip}
        content={content}
        ariaLabel={
          ariaLabel ||
          (typeof text === 'string' && text.trim()
            ? `${text} information`
            : 'More information')
        }
        size={size}
        align={align}
        maxWidth={maxWidth}
      />
    </span>
  );
}

export default function HelperTooltip({
  text = '',
  content = null,
  ariaLabel = '',
  size = 13,
  align = 'right',
  maxWidth = 220,
}) {
  const [open, setOpen] = useState(false);
  const triggerSize = Math.max(size + 2, 14);
  const [position, setPosition] = useState(null);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const tooltipId = useId();

  const hasCustomContent = content !== null && content !== undefined;
  const tooltipBody = hasCustomContent ? content : text;

  useEffect(() => {
    function handlePointerDown(event) {
      if (!wrapRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return undefined;
    }

    function updatePosition() {
      const triggerNode = triggerRef.current;
      const tooltipNode = tooltipRef.current;

      if (!triggerNode || !tooltipNode || typeof window === 'undefined') {
        return;
      }

      const rootStyles = window.getComputedStyle(document.documentElement);
      const topReserved =
        getCssPx(rootStyles, '--header-offset-height') + VIEWPORT_GUTTER;
      const bottomReserved =
        getCssPx(rootStyles, '--bottom-nav-total-height') + VIEWPORT_GUTTER;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const availableWidth = Math.max(0, viewportWidth - VIEWPORT_GUTTER * 2);
      const resolvedWidth = Math.min(maxWidth, availableWidth);

      tooltipNode.style.maxWidth = `${resolvedWidth}px`;
      tooltipNode.style.maxHeight = `${Math.max(
        96,
        viewportHeight - topReserved - bottomReserved
      )}px`;

      const triggerRect = triggerNode.getBoundingClientRect();
      const tooltipRect = tooltipNode.getBoundingClientRect();
      const availableBelow =
        viewportHeight - bottomReserved - (triggerRect.bottom + TOOLTIP_OFFSET);
      const availableAbove = triggerRect.top - topReserved - TOOLTIP_OFFSET;
      const shouldPlaceBelow =
        availableBelow >= tooltipRect.height ||
        availableBelow >= availableAbove;

      const nextTop = shouldPlaceBelow
        ? clamp(
            triggerRect.bottom + TOOLTIP_OFFSET,
            topReserved,
            viewportHeight - bottomReserved - tooltipRect.height
          )
        : clamp(
            triggerRect.top - tooltipRect.height - TOOLTIP_OFFSET,
            topReserved,
            viewportHeight - bottomReserved - tooltipRect.height
          );

      const desiredLeft =
        align === 'left'
          ? triggerRect.left
          : triggerRect.right - tooltipRect.width;

      const nextLeft = clamp(
        desiredLeft,
        VIEWPORT_GUTTER,
        viewportWidth - VIEWPORT_GUTTER - tooltipRect.width
      );

      setPosition({
        top: nextTop,
        left: nextLeft,
        maxWidth: resolvedWidth,
        maxHeight: Math.max(96, viewportHeight - topReserved - bottomReserved),
      });
    }

    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [align, maxWidth, open]);

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen((previous) => !previous);
      return;
    }

    if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  if (!tooltipBody) {
    return null;
  }

  const tooltipVars = position
    ? {
        '--helper-tooltip-top': `${position.top}px`,
        '--helper-tooltip-left': `${position.left}px`,
        '--helper-tooltip-max-width': `${position.maxWidth}px`,
        '--helper-tooltip-max-height': `${position.maxHeight}px`,
      }
    : undefined;

  return (
    <span
      ref={wrapRef}
      className={styles.wrap}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        data-no-press="true"
        aria-label={ariaLabel || text || 'More information'}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={styles.trigger}
        style={{ '--helper-tooltip-trigger-size': `${triggerSize}px` }}
      >
        <span className={styles.iconWrap}>
          <Info size={size} strokeWidth={1.85} className={styles.icon} />
        </span>
      </button>

      {open ? (
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className={[
            styles.tooltip,
            position ? '' : styles.tooltipHidden,
          ].filter(Boolean).join(' ')}
          style={tooltipVars}
        >
          {hasCustomContent ? (
            tooltipBody
          ) : (
            <span className={styles.plainText}>{tooltipBody}</span>
          )}
        </span>
      ) : null}
    </span>
  );
}

function getCssPx(styles, variableName) {
  const rawValue = styles.getPropertyValue(variableName);
  const parsedValue = Number.parseFloat(rawValue);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function clamp(value, min, max) {
  if (max < min) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
