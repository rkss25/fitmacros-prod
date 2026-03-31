import { cloneElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { sectionEyebrowTextStyle } from '../../../components/layout/screenLayout';
import { typography } from '../../../styles/typography';
import {
  useDashboardHeroWidgets,
  useToggleDashboardHeroWidgetAction,
} from '../../../stores/uiStore.selectors';
import {
  getHeroWidgetCatalog,
  HERO_WIDGET_IDS,
  MAX_HERO_WIDGETS,
} from '../lib/heroWidgets';

const MOBILE_BREAKPOINT_PX = 768;
const HERO_CARD_MIN_HEIGHT = 186;
const HERO_CATALOG = getHeroWidgetCatalog();

// ─── Main export ──────────────────────────────────────────────────────────────

export default function HeroSection({ widgets = [] }) {
  const isCarouselMode = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const normalizedWidgets = useMemo(() => widgets.filter(Boolean), [widgets]);

  const shouldRenderPlaceholder = normalizedWidgets.length === 1;
  const displayWidgets = useMemo(() => {
    if (!shouldRenderPlaceholder) return normalizedWidgets;
    return [
      ...normalizedWidgets,
      {
        key: 'hero-placeholder',
        node: <HeroPlaceholderCard onOpenComposer={() => setCustomizeOpen(true)} />,
      },
    ];
  }, [normalizedWidgets, shouldRenderPlaceholder]);

  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, displayWidgets.length);
  }, [displayWidgets.length]);

  useEffect(() => {
    if (activeIndex > displayWidgets.length - 1) setActiveIndex(0);
  }, [activeIndex, displayWidgets.length]);

  useEffect(() => {
    setAnimationKey((current) => current + 1);
  }, []);

  const updateActiveIndex = useCallback(() => {
    const node = carouselRef.current;
    if (!node) return;

    const currentScrollLeft = node.scrollLeft;
    const offsets = slideRefs.current
      .slice(0, displayWidgets.length)
      .map((slideNode) => slideNode?.offsetLeft ?? 0);

    if (!offsets.length) return;

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    offsets.forEach((offset, index) => {
      const distance = Math.abs(offset - currentScrollLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    setActiveIndex((current) => {
      if (current === nearestIndex) return current;
      // Bump animation key so recharts re-runs mount animation on new slide
      setAnimationKey((k) => k + 1);
      return nearestIndex;
    });
  }, [displayWidgets.length]);


  const handleCarouselPointerDown = useCallback((event) => {
    const node = carouselRef.current;
    if (!node || event.pointerType === 'touch' || event.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: node.scrollLeft,
    };
    node.style.cursor = 'grabbing';
    node.setPointerCapture?.(event.pointerId);
  }, []);

  const handleCarouselPointerMove = useCallback((event) => {
    const node = carouselRef.current;
    const state = dragStateRef.current;
    if (!node || !state.active) return;
    const deltaX = event.clientX - state.startX;
    node.scrollLeft = state.scrollLeft - deltaX;
  }, []);

  const handleCarouselPointerRelease = useCallback((event) => {
    const node = carouselRef.current;
    if (!node || !dragStateRef.current.active) return;
    dragStateRef.current = { active: false, startX: 0, scrollLeft: 0 };
    node.style.cursor = 'grab';
    node.releasePointerCapture?.(event.pointerId);
  }, []);

  useEffect(() => {
    if (!isCarouselMode || !carouselRef.current) return undefined;

    const node = carouselRef.current;
    updateActiveIndex();
    node.addEventListener('scroll', updateActiveIndex, { passive: true });
    window.addEventListener('resize', updateActiveIndex);

    return () => {
      node.removeEventListener('scroll', updateActiveIndex);
      window.removeEventListener('resize', updateActiveIndex);
    };
  }, [isCarouselMode, updateActiveIndex]);

  if (normalizedWidgets.length === 0) return null;

  // Inject animationKey into every widget node so recharts re-runs animation on slide change
  const animatedWidgets = displayWidgets.map((widget) => {
    if (widget.key === 'hero-placeholder') return widget;
    return {
      ...widget,
      node: cloneWithAnimationKey(widget.node, animationKey),
    };
  });

  return (
    <div style={heroSectionWrapStyle}>
      {/* Section header: OVERVIEW + Customize */}
      <div style={sectionHeaderRowStyle}>
        <div style={sectionEyebrowTextStyle}>OVERVIEW</div>
        <Button
          variant="compactUtility"
          onClick={() => setCustomizeOpen(true)}
          title="Customize overview cards"
        >
          Customize
        </Button>
      </div>

      {isCarouselMode ? (
        <div style={heroSectionStyle}>
          <div
            ref={carouselRef}
            style={carouselTrackStyle}
            onPointerDown={handleCarouselPointerDown}
            onPointerMove={handleCarouselPointerMove}
            onPointerUp={handleCarouselPointerRelease}
            onPointerCancel={handleCarouselPointerRelease}
            onPointerLeave={handleCarouselPointerRelease}
          >
            {animatedWidgets.map((widget, index) => (
              <div
                key={widget.key || index}
                ref={(node) => { slideRefs.current[index] = node; }}
                style={carouselSlideStyle}
              >
                {widget.node}
              </div>
            ))}
          </div>

          <div style={bulletRowStyle} aria-label="Overview widget pagination">
            {animatedWidgets.map((widget, index) => (
              <button
                key={widget.key || index}
                type="button"
                aria-label={`Go to overview card ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => {
                  scrollToSlide(index, carouselRef, slideRefs, setActiveIndex);
                  setAnimationKey((k) => k + 1);
                }}
                style={index === activeIndex ? bulletActiveStyle : bulletButtonStyle}
              />
            ))}
          </div>
        </div>
      ) : (
        <div style={heroSectionStyle}>
          <div style={heroGridStyle}>
            {normalizedWidgets.map((widget, index) => (
              <div key={widget.key || index} style={heroGridCellStyle}>
                {cloneWithAnimationKey(widget.node, animationKey)}
              </div>
            ))}
            {shouldRenderPlaceholder ? (
              <div style={heroGridCellStyle}>
                <HeroPlaceholderCard onOpenComposer={() => setCustomizeOpen(true)} />
              </div>
            ) : null}
          </div>
        </div>
      )}

      <HeroCustomizeComposer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
      />
    </div>
  );
}

// ─── Inject animationKey into card props ──────────────────────────────────────

function cloneWithAnimationKey(node, animationKey) {
  if (!node || typeof node !== 'object' || !node.type) return node;
  return cloneElement(node, { animationKey });
}

// ─── Placeholder card ─────────────────────────────────────────────────────────

function HeroPlaceholderCard({ onOpenComposer }) {
  return (
    <button
      type="button"
      onClick={onOpenComposer}
      style={placeholderButtonStyle}
      aria-label="Add an overview card"
    >
      <Card variant="flat" style={placeholderCardStyle}>
        <div style={placeholderBodyStyle}>
          <div style={placeholderCopyBlockStyle}>
            <div style={placeholderCopyStyle}>
              Add an overview card to this slot
            </div>
            <div style={placeholderActionStyle}>Customize</div>
          </div>
        </div>
      </Card>
    </button>
  );
}

// ─── Customize composer ───────────────────────────────────────────────────────

function HeroCustomizeComposer({ open, onClose }) {
  const activeWidgetIds = useDashboardHeroWidgets();
  const toggleWidget = useToggleDashboardHeroWidgetAction();

  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Overview cards"
      subtitle={`Calories is always pinned. Add up to ${MAX_HERO_WIDGETS - 1} more cards.`}
      variant="config"
      width="460px"
    >
      <div style={catalogListStyle}>
        {HERO_CATALOG.map((widget) => {
          const isActive = activeWidgetIds.includes(widget.id);
          const isPinned = widget.pinned;
          const isFull = !isActive && activeWidgetIds.length >= MAX_HERO_WIDGETS;
          const isDisabled = isPinned || isFull;
          const Icon = widget.icon;

          let metaLabel;
          if (isPinned)   metaLabel = 'Pinned';
          else if (isActive) metaLabel = 'Active';
          else if (isFull)   metaLabel = 'Full';
          else               metaLabel = 'Add';

          return (
            <button
              key={widget.id}
              type="button"
              onClick={() => !isDisabled && toggleWidget(widget.id)}
              disabled={isDisabled}
              style={catalogOptionStyle(isDisabled)}
              aria-pressed={isActive}
            >
              <span style={catalogOptionLabelWrapStyle}>
                <span style={catalogIconWrapStyle}>
                  <Icon size={14} strokeWidth={1.9} />
                </span>
                <span style={catalogTextBlockStyle}>
                  <span style={catalogOptionNameStyle}>{widget.label}</span>
                  <span style={catalogOptionDescStyle}>{widget.description}</span>
                </span>
              </span>
              <span style={catalogMetaStyle(isActive, isDisabled, isPinned)}>
                {metaLabel}
              </span>
            </button>
          );
        })}
      </div>
    </BottomComposer>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT_PX : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handle = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX);
    handle();
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, []);

  return isMobile;
}

function scrollToSlide(index, carouselRef, slideRefs, setActiveIndex) {
  const node = carouselRef.current;
  const slideNode = slideRefs.current[index];
  if (!node || !slideNode) return;
  node.scrollTo({ left: slideNode.offsetLeft, behavior: 'smooth' });
  setActiveIndex(index);
}


// ─── Styles ───────────────────────────────────────────────────────────────────

const heroSectionWrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const sectionHeaderRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const heroSectionStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const carouselTrackStyle = {
  display: 'flex',
  alignItems: 'stretch',
  gap: 'var(--space-3)',
  overflowX: 'auto',
  scrollSnapType: 'x mandatory',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
  WebkitOverflowScrolling: 'touch',
  cursor: 'grab',
  touchAction: 'auto',
  userSelect: 'none',
  overscrollBehaviorX: 'contain',
};

const carouselSlideStyle = {
  display: 'flex',
  flex: '0 0 100%',
  width: '100%',
  minWidth: 0,
  scrollSnapAlign: 'start',
};

const bulletRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};

const bulletButtonStyle = {
  padding: 0,
  border: 'none',
  appearance: 'none',
  cursor: 'pointer',
  width: 6,
  height: 6,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-muted) 48%, transparent)',
  transition: 'transform 160ms ease, background 160ms ease',
};

const bulletActiveStyle = {
  ...bulletButtonStyle,
  background: 'var(--text)',
  boxShadow: '0 0 0 2px color-mix(in srgb, var(--text) 14%, transparent)',
  transform: 'scale(1.08)',
};

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'stretch',
  gridAutoRows: '1fr',
};

const heroGridCellStyle = {
  display: 'flex',
  minWidth: 0,
};

const placeholderButtonStyle = {
  display: 'block',
  width: '100%',
  minHeight: HERO_CARD_MIN_HEIGHT,
  height: '100%',
  padding: 0,
  margin: 0,
  appearance: 'none',
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  textAlign: 'inherit',
  cursor: 'pointer',
};

const placeholderCardStyle = {
  display: 'grid',
  minHeight: HERO_CARD_MIN_HEIGHT,
  height: '100%',
  borderStyle: 'dashed',
  borderColor: 'color-mix(in srgb, var(--divider) 76%, transparent)',
  background: 'color-mix(in srgb, var(--surface) 60%, transparent)',
};

const placeholderBodyStyle = {
  minHeight: HERO_CARD_MIN_HEIGHT,
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

const placeholderCopyBlockStyle = {
  display: 'grid',
  gap: 8,
  alignItems: 'center',
  justifyItems: 'center',
};

const placeholderCopyStyle = {
  maxWidth: 220,
  fontSize: 'var(--type-size-label)',
  lineHeight: 'var(--line-height-body)',
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)',
};

const placeholderActionStyle = {
  fontSize: '11px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
};

// ─── Composer styles ──────────────────────────────────────────────────────────

const catalogListStyle = {
  display: 'grid',
  gap: 8,
};

const catalogOptionStyle = (isDisabled) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '12px 14px',
  border: '1px solid var(--divider)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface)',
  cursor: isDisabled ? 'default' : 'pointer',
  opacity: isDisabled ? 0.55 : 1,
  textAlign: 'left',
  width: '100%',
  appearance: 'none',
  color: 'inherit',
});

const catalogOptionLabelWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  minWidth: 0,
};

const catalogIconWrapStyle = {
  flexShrink: 0,
  color: 'var(--text-secondary)',
};

const catalogTextBlockStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
};

const catalogOptionNameStyle = {
  fontSize: '13px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-primary)',
};

const catalogOptionDescStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const catalogMetaStyle = (isActive, isDisabled, isPinned) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 24,
  padding: '0 8px',
  borderRadius: 999,
  border: '1px solid var(--divider)',
  fontSize: '10px',
  lineHeight: 1,
  whiteSpace: 'nowrap',
  flexShrink: 0,
  color: isPinned
    ? 'var(--text-muted)'
    : isActive
      ? 'var(--text-primary)'
      : 'var(--text-muted)',
  background: isActive && !isPinned
    ? 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)'
    : 'transparent',
});
