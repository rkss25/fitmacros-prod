import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { typography } from '../../styles/typography';

const VIEWPORT_GUTTER = 8;
const TOOLTIP_OFFSET = 8;

export const PRODUCT_INLINE_HELPER_TOOLTIP_PROPS = Object.freeze({
  size: 12,
  align: 'right',
  maxWidth: 220,
});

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
  if (!tooltip && (content === null || content === undefined)) {
    return (
      <span style={{ ...labelWrapStyle, gap, ...style }}>
        <span style={textStyle}>{text}</span>
      </span>
    );
  }

  return (
    <span style={{ ...labelWrapStyle, gap, ...style }}>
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

  return (
    <span
      ref={wrapRef}
      style={wrapStyle}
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
        style={{ ...triggerStyle, width: triggerSize, height: triggerSize, minWidth: triggerSize, minHeight: triggerSize }}
      >
        <span style={iconWrapStyle}>
          <Info size={size} strokeWidth={2.15} style={iconStyle} />
        </span>
      </button>

      {open ? (
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          style={{
            ...tooltipStyle,
            ...(position
              ? {
                  top: `${position.top}px`,
                  left: `${position.left}px`,
                  maxWidth: `${position.maxWidth}px`,
                  maxHeight: `${position.maxHeight}px`,
                  opacity: 1,
                }
              : hiddenTooltipStyle),
          }}
        >
          {hasCustomContent ? (
            tooltipBody
          ) : (
            <span style={plainTextStyle}>{tooltipBody}</span>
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

const labelWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minWidth: 0,
};

const wrapStyle = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'center',
  flex: '0 0 auto',
  lineHeight: 1,
  verticalAlign: 'middle',
  textTransform: 'none',
  letterSpacing: 'normal',
};

const triggerStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  border: 'none',
  background: 'transparent',
  color: 'var(--type-color-helper)',
  opacity: 0.95,
  cursor: 'help',
  alignSelf: 'center',
  transform: 'translateY(-0.5px)',
  userSelect: 'none',
  WebkitTapHighlightColor: 'transparent',
  textTransform: 'none',
  letterSpacing: 'normal',
  lineHeight: 1,
  fontWeight: 'var(--font-weight-regular)',
};


const iconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
};

const iconStyle = {
  display: 'block',
};

const tooltipStyle = {
  position: 'fixed',
  minWidth: 160,
  padding: '8px 10px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  color: 'var(--type-color-helper)',
  boxShadow: 'var(--tooltip-shadow)',
  zIndex: 120,
  textTransform: 'none',
  letterSpacing: 'normal',
  fontFamily: 'inherit',
  fontWeight: 'var(--font-weight-regular)',
  overflowY: 'auto',
};

const hiddenTooltipStyle = {
  top: 0,
  left: 0,
  opacity: 0,
  pointerEvents: 'none',
};

const plainTextStyle = {
  display: 'block',
  ...typography.helper,
  color: 'inherit',
  textTransform: 'none',
  letterSpacing: 'normal',
  whiteSpace: 'normal',
};

// FILE: /src/components/ui/HelperTooltip.jsx
