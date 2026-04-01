import { cloneElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { sectionEyebrowTextStyle } from '../../../components/layout/screenLayout';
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

// ─── Carousel nav overlay CSS (injected once) ─────────────────────────────────
//
// Using a <style> tag is the only layout-safe way to apply hover-state and
// media-query-gated visibility without touching any existing layout styles.
// The overlay container itself is pointer-events:none; only the buttons are
// pointer-events:auto so they never intercept touch/scroll on mobile.

const CAROUSEL_NAV_STYLE_ID = 'hero-carousel-nav-styles';

function injectCarouselNavStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(CAROUSEL_NAV_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = CAROUSEL_NAV_STYLE_ID;
  style.textContent = `
    /* Overlay — spans full hero section, never participates in layout flow */
    .hero-carousel-nav-overlay {
      display: none; /* hidden on touch/mobile devices — enabled below */
    }

    /* Only activate on hover-capable, fine-pointer (mouse) devices */
    @media (hover: hover) and (pointer: fine) {
      /* Give the heroSection container a positioning context — it is a grid
         with gap, so the overlay's inset:0 covers the track + bullet row.
         Buttons use top: calc(50% - 16px) relative to the track height only,
         which works because the track occupies ~90% of the section height. */
      .hero-carousel-hover-zone {
        position: relative;
      }

      .hero-carousel-nav-overlay {
        display: block;
        position: absolute;
        inset: 0;
        /* Stop at the track bottom — exclude the bullet row height (~22px + gap) */
        bottom: calc(var(--space-3, 12px) + 22px);
        pointer-events: none;
        z-index: 2;
      }

      .hero-carousel-nav-btn {
        position: absolute;
        top: calc(50% - 16px);
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        /* Base state — matches sharedSurfaceButtonStyle */
        border: 1px solid var(--border);
        background: var(--surface-elevated);
        color: var(--type-color-button);
        cursor: pointer;
        /* Hidden by default — reveal on parent hover */
        opacity: 0;
        transition: opacity 180ms ease, background 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
        overflow: visible;
      }

      /* Reveal buttons when hovering the hero section wrapper */
      .hero-carousel-hover-zone:hover .hero-carousel-nav-btn {
        opacity: 1;
      }

      /* Hover highlight — matches interactiveIconButtonStateStyles.hover* from sharedButtonStyles.js */
      .hero-carousel-nav-btn:hover {
        background: color-mix(in srgb, var(--accent) 12%, var(--surface-elevated));
        border-color: color-mix(in srgb, var(--accent) 30%, var(--divider));
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 8%, transparent) inset, var(--shadow-sm);
      }

      .hero-carousel-nav-btn--prev {
        left: 8px;
      }

      .hero-carousel-nav-btn--next {
        right: 8px;
      }

      /* Hide individual button when at boundary */
      .hero-carousel-nav-btn[disabled] {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);
}

// ─── Carousel nav overlay component ──────────────────────────────────────────
//
// Pure overlay — position:absolute, pointer-events:none container.
// Buttons scroll the carousel by exactly one slide width using scrollBy.
// No drag logic, no touch handling, no layout participation.

function CarouselNavOverlay({ carouselRef, activeIndex, totalSlides }) {
  const atStart = activeIndex === 0;
  const atEnd = activeIndex === totalSlides - 1;

  const handlePrev = useCallback((e) => {
    e.preventDefault();
    const node = carouselRef.current;
    if (!node) return;
    // Scroll by one full slide width (the track's visible width)
    const slideWidth = node.offsetWidth;
    node.scrollBy({ left: -slideWidth, behavior: 'smooth' });
  }, [carouselRef]);

  const handleNext = useCallback((e) => {
    e.preventDefault();
    const node = carouselRef.current;
    if (!node) return;
    const slideWidth = node.offsetWidth;
    node.scrollBy({ left: slideWidth, behavior: 'smooth' });
  }, [carouselRef]);

  return (
    <div className="hero-carousel-nav-overlay" aria-hidden="true">
      <button
        type="button"
        className="hero-carousel-nav-btn hero-carousel-nav-btn--prev"
        onClick={handlePrev}
        disabled={atStart}
        tabIndex={-1}
      >
        {/* Inline SVG chevron — no external dependency, no layout cost */}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M7.5 2L4 6l3.5 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        className="hero-carousel-nav-btn hero-carousel-nav-btn--next"
        onClick={handleNext}
        disabled={atEnd}
        tabIndex={-1}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M4.5 2L8 6l-3.5 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function HeroSection({ widgets = [] }) {
  const isCarouselMode = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // Inject the carousel nav CSS once on mount
  useEffect(() => { injectCarouselNavStyles(); }, []);

  const normalizedWidgets = useMemo(() => widgets.filter(Boolean), [widgets]);

  // Add a placeholder whenever there is an odd number of cards so every row
  // stays balanced (2-column grid) and the carousel never has an orphaned slide.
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
        /*
         * CAROUSEL MODE
         *
         * The overlay uses position:absolute. Its containing block must be
         * the carouselTrack's nearest positioned ancestor. We cannot add
         * position:relative to the track itself (overflow:auto clips abs children).
         *
         * Solution: the heroSectionStyle div gets position:relative via the
         * hero-carousel-hover-zone class. The overlay uses inset:0 but its
         * height is constrained by the track's natural height — the bullet row
         * below is outside the overlay's inset so buttons won't overlap it.
         * The hover zone class also triggers button visibility on :hover.
         */
        <div style={heroSectionStyle} className="hero-carousel-hover-zone">
          <CarouselNavOverlay
            carouselRef={carouselRef}
            slideRefs={slideRefs}
            activeIndex={activeIndex}
            totalSlides={animatedWidgets.length}
          />

          <div
            ref={carouselRef}
            style={carouselTrackStyle}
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
      title="Customize Cards"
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

// Wrapper around the carousel track. Provides the position:relative containing block
// for the nav button overlay. Has no overflow so absolute children are never clipped
// by the track's overflowX:auto. Height matches the track naturally.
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
