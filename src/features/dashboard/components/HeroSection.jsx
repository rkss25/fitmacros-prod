import { cloneElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import AnalyticsPlaceholderCard from '../../../components/ui/AnalyticsPlaceholderCard';
import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import CarouselHoverNavOverlay from '../../../components/ui/CarouselHoverNavOverlay';
import {
  useDashboardHeroWidgets,
  useToggleDashboardHeroWidgetAction,
} from '../../../stores/uiStore.selectors';
import {
  getHeroWidgetCatalog,
  MAX_HERO_WIDGETS,
} from '../lib/heroWidgets';

const MOBILE_BREAKPOINT_PX = 768;
const HERO_CATALOG = getHeroWidgetCatalog();

export default function HeroSection({ widgets = [] }) {
  const isCarouselMode = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const measureRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [mobileSlideHeight, setMobileSlideHeight] = useState(0);

  const normalizedWidgets = useMemo(() => widgets.filter(Boolean), [widgets]);

  const shouldRenderPlaceholder = normalizedWidgets.length % 2 !== 0;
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
    measureRefs.current = measureRefs.current.slice(0, displayWidgets.length);
  }, [displayWidgets.length]);

  useEffect(() => {
    if (!isCarouselMode) {
      setMobileSlideHeight(0);
    }
  }, [isCarouselMode]);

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
      setAnimationKey((key) => key + 1);
      return nearestIndex;
    });
  }, [displayWidgets.length]);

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
  useEffect(() => {
    if (!isCarouselMode || typeof window === 'undefined') return undefined;

    const updateHeight = () => {
      const nextHeight = measureRefs.current
        .slice(0, displayWidgets.length)
        .reduce((maxHeight, node) => {
          const measuredHeight = Number(node?.offsetHeight || 0);
          return measuredHeight > maxHeight ? measuredHeight : maxHeight;
        }, 0);

      setMobileSlideHeight((current) => (current === nextHeight ? current : nextHeight));
    };

    const frameId = window.requestAnimationFrame(updateHeight);
    window.addEventListener('resize', updateHeight);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateHeight);
      measureRefs.current
        .slice(0, displayWidgets.length)
        .forEach((node) => {
          if (node) observer.observe(node);
        });
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateHeight);
      observer?.disconnect();
    };
  }, [displayWidgets, isCarouselMode]);

  if (normalizedWidgets.length === 0) return null;

  const animatedWidgets = displayWidgets.map((widget) => {
    if (widget.key === 'hero-placeholder') return widget;
    return {
      ...widget,
      node: cloneWithAnimationKey(widget.node, animationKey),
    };
  });

  return (
    <AnalyticsSectionFrame
      label="OVERVIEW"
      action={(
        <Button
          variant="compactUtility"
          onClick={() => setCustomizeOpen(true)}
          title="Customize overview cards"
        >
          Customize
        </Button>
      )}
    >
      {isCarouselMode ? (
        <div style={heroSectionStyle} className="analytics-carousel-hover-zone">
          <CarouselHoverNavOverlay
            carouselRef={carouselRef}
            activeIndex={activeIndex}
            totalSlides={animatedWidgets.length}
          />

          <div
            ref={carouselRef}
            style={carouselTrackStyle}
          >
            {animatedWidgets.map((widget, index) => {
              // Lazy mount: only render the active slide and its immediate neighbors.
              // This prevents 4 heavy Recharts instances from mounting simultaneously
              // when only 1 is visible on mobile.
              const isNearActive = Math.abs(index - activeIndex) <= 1;

              return (
                <div
                  key={widget.key || index}
                  ref={(node) => { slideRefs.current[index] = node; }}
                  style={carouselSlideStyle(mobileSlideHeight)}
                >
                  <div style={carouselCardFrameStyle(mobileSlideHeight)}>
                    {isNearActive ? widget.node : <div style={lazySlotPlaceholderStyle} />}
                  </div>
                </div>
              );
            })}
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
                  setAnimationKey((key) => key + 1);
                }}
                style={index === activeIndex ? bulletActiveStyle : bulletButtonStyle}
              />
            ))}
          </div>

          <div aria-hidden="true" style={measureTrackStyle}>
            {animatedWidgets.map((widget, index) => (
              <div
                key={`measure-${widget.key || index}`}
                ref={(node) => { measureRefs.current[index] = node; }}
                style={measureSlideStyle}
              >
                {widget.node}
              </div>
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
    </AnalyticsSectionFrame>
  );
}

function cloneWithAnimationKey(node, animationKey) {
  if (!node || typeof node !== 'object' || !node.type) return node;
  return cloneElement(node, { animationKey });
}

function HeroPlaceholderCard({ onOpenComposer }) {
  return (
    <AnalyticsPlaceholderCard
      onClick={onOpenComposer}
      ariaLabel="Add an overview card"
      copy="Add an overview card to this slot"
      actionLabel="Customize"
    />
  );
}

function HeroCustomizeComposer({ open, onClose }) {
  const activeWidgetIds = useDashboardHeroWidgets();
  const toggleWidget = useToggleDashboardHeroWidgetAction();
  const [pendingIds, setPendingIds] = useState(null);

  // Sync pending state when composer opens
  useEffect(() => {
    if (open) {
      setPendingIds(null);
    }
  }, [open]);

  const displayIds = pendingIds ?? activeWidgetIds;

  function handleToggle(widgetId) {
    const currentIds = pendingIds ?? [...activeWidgetIds];
    const isPinned = HERO_CATALOG.find((w) => w.id === widgetId)?.pinned;

    if (isPinned) return;

    if (currentIds.includes(widgetId)) {
      setPendingIds(currentIds.filter((id) => id !== widgetId));
    } else if (currentIds.length < MAX_HERO_WIDGETS) {
      setPendingIds([...currentIds, widgetId]);
    }
  }

  function handleClose() {
    // Commit pending changes on close
    if (pendingIds !== null) {
      pendingIds.forEach((id) => {
        if (!activeWidgetIds.includes(id)) {
          toggleWidget(id);
        }
      });
      activeWidgetIds.forEach((id) => {
        if (!pendingIds.includes(id)) {
          toggleWidget(id);
        }
      });
    }

    setPendingIds(null);
    onClose();
  }

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title="Customize Cards"
      subtitle={`Calories is always pinned. Add up to ${MAX_HERO_WIDGETS - 1} more cards.`}
      variant="config"
      width="460px"
    >
      <div style={catalogListStyle}>
        {HERO_CATALOG.map((widget) => {
          const isActive = displayIds.includes(widget.id);
          const isPinned = widget.pinned;
          const isFull = !isActive && displayIds.length >= MAX_HERO_WIDGETS;
          const isDisabled = isPinned || isFull;
          const Icon = widget.icon;

          let metaLabel;
          if (isPinned) metaLabel = 'Pinned';
          else if (isActive) metaLabel = 'Active';
          else if (isFull) metaLabel = 'Full';
          else metaLabel = 'Add';

          return (
            <button
              key={widget.id}
              type="button"
              onClick={() => !isDisabled && handleToggle(widget.id)}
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

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT_PX : true
  ));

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

const heroSectionStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  position: 'relative',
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
  touchAction: 'auto',
  overscrollBehaviorX: 'contain',
};

const carouselSlideStyle = (mobileSlideHeight) => ({
  display: 'flex',
  flex: '0 0 100%',
  width: '100%',
  minWidth: 0,
  minHeight: mobileSlideHeight || undefined,
  scrollSnapAlign: 'start',
});

const carouselCardFrameStyle = (mobileSlideHeight) => ({
  display: 'flex',
  flex: 1,
  minWidth: 0,
  minHeight: mobileSlideHeight || undefined,
});


const measureTrackStyle = {
  position: 'absolute',
  inset: 0,
  visibility: 'hidden',
  pointerEvents: 'none',
  zIndex: -1,
  overflow: 'hidden',
};

const measureSlideStyle = {
  width: '100%',
  minWidth: 0,
  marginBottom: 'var(--space-3)',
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

const catalogListStyle = {
  display: 'grid',
  gap: 4,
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
  gap: 8,
  minWidth: 0,
};

const catalogIconWrapStyle = {
  flexShrink: 0,
  color: 'var(--text-secondary)',
};

const catalogTextBlockStyle = {
  display: 'grid',
  gap: 1,
  minWidth: 0,
};

const catalogOptionNameStyle = {
  fontSize: '13px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-primary)',
};

const catalogOptionDescStyle = {
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-secondary)',
};

const catalogMetaStyle = (isActive, isDisabled, isPinned) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 22,
  padding: '0 8px',
  borderRadius: 999,
  border: '1px solid var(--divider)',
  fontSize: '11px',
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

const lazySlotPlaceholderStyle = {
  width: '100%',
  minHeight: 200,
  borderRadius: 'var(--radius-lg)',
  background: 'var(--surface-soft)',
};
