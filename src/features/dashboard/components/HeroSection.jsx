import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import Card from '../../../components/ui/Card';

const MOBILE_BREAKPOINT_PX = 768;
const HERO_CARD_MIN_HEIGHT = 174;

export default function HeroSection({ widgets = [] }) {
  const isMobile = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);

  const normalizedWidgets = useMemo(() => widgets.filter(Boolean), [widgets]);

  const shouldRenderPlaceholder = normalizedWidgets.length === 1;
  const displayWidgets = useMemo(() => {
    if (!shouldRenderPlaceholder) {
      return normalizedWidgets;
    }

    return [
      ...normalizedWidgets,
      {
        key: 'hero-placeholder',
        node: <HeroPlaceholderCard onOpenComposer={() => setComposerOpen(true)} />,
      },
    ];
  }, [normalizedWidgets, shouldRenderPlaceholder]);

  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, displayWidgets.length);
  }, [displayWidgets.length]);

  useEffect(() => {
    if (activeIndex > displayWidgets.length - 1) {
      setActiveIndex(0);
    }
  }, [activeIndex, displayWidgets.length]);

  const updateActiveIndex = useCallback(() => {
    const node = carouselRef.current;
    if (!node) {
      return;
    }

    const currentScrollLeft = node.scrollLeft;
    const offsets = slideRefs.current
      .slice(0, displayWidgets.length)
      .map((slideNode) => slideNode?.offsetLeft ?? 0);

    if (offsets.length === 0) {
      return;
    }

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    offsets.forEach((offset, index) => {
      const distance = Math.abs(offset - currentScrollLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    setActiveIndex((current) =>
      current === nearestIndex ? current : nearestIndex
    );
  }, [displayWidgets.length]);

  useEffect(() => {
    if (!isMobile || !carouselRef.current) {
      return undefined;
    }

    const node = carouselRef.current;

    function handleScroll() {
      updateActiveIndex();
    }

    updateActiveIndex();
    node.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateActiveIndex);

    return () => {
      node.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateActiveIndex);
    };
  }, [isMobile, updateActiveIndex]);

  if (normalizedWidgets.length === 0) {
    return null;
  }

  return (
    <>
      {isMobile ? (
        <div style={heroSectionStyle}>
          <div ref={carouselRef} style={carouselTrackStyle}>
            {displayWidgets.map((widget, index) => (
              <div
                key={widget.key || index}
                ref={(node) => {
                  slideRefs.current[index] = node;
                }}
                style={carouselSlideStyle}
              >
                {widget.node}
              </div>
            ))}
          </div>

          <div style={bulletRowStyle} aria-label="Hero widget pagination">
            {displayWidgets.map((widget, index) => (
              <button
                key={widget.key || index}
                type="button"
                aria-label={`Go to hero widget ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => scrollToSlide(index, carouselRef, slideRefs, setActiveIndex)}
                style={{
                  ...bulletButtonStyle,
                  ...(index === activeIndex ? bulletActiveStyle : bulletStyle),
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div style={heroSectionStyle}>
          <div style={heroGridStyle}>
            {normalizedWidgets.map((widget, index) => (
              <div key={widget.key || index} style={heroGridCellStyle}>
                {widget.node}
              </div>
            ))}

            {shouldRenderPlaceholder ? (
              <div style={heroGridCellStyle}>
                <HeroPlaceholderCard onOpenComposer={() => setComposerOpen(true)} />
              </div>
            ) : null}
          </div>
        </div>
      )}

      <HeroTemplateComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
      />
    </>
  );
}

function HeroPlaceholderCard({ onOpenComposer }) {
  return (
    <button
      type="button"
      onClick={onOpenComposer}
      style={placeholderButtonStyle}
      aria-label="Choose a hero card template"
    >
      <Card variant="flat" style={placeholderCardStyle}>
        <div style={placeholderBodyStyle}>
          <div style={placeholderCopyBlockStyle}>
            <div style={placeholderCopyStyle}>
              Personalize this section with another hero card
            </div>
            <div style={placeholderActionStyle}>Choose template</div>
          </div>
        </div>
      </Card>
    </button>
  );
}

function HeroTemplateComposer({ open, onClose }) {
  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Hero cards"
      subtitle="Calories stays pinned as the first hero card. Additional hero templates will plug into this picker in the next phase."
      variant="config"
      width="460px"
    >
      <div style={templateListStyle}>
        <div style={templateRowStyle}>
          <div style={templateCopyStyle}>
            <div style={templateTitleStyle}>Calories</div>
            <div style={templateSubtitleStyle}>Pinned first hero card</div>
          </div>
          <div style={templateMetaActiveStyle}>Active</div>
        </div>

        <div style={templateRowStyle}>
          <div style={templateCopyStyle}>
            <div style={templateTitleStyle}>More hero cards</div>
            <div style={templateSubtitleStyle}>Template selection will expand in Hero Phase 2</div>
          </div>
          <div style={templateMetaMutedStyle}>Coming soon</div>
        </div>
      </div>
    </BottomComposer>
  );
}

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }

    return window.innerWidth < MOBILE_BREAKPOINT_PX;
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    function handleResize() {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX);
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

function scrollToSlide(index, carouselRef, slideRefs, setActiveIndex) {
  const node = carouselRef.current;
  const slideNode = slideRefs.current[index];
  if (!node || !slideNode) {
    return;
  }

  node.scrollTo({
    left: slideNode.offsetLeft,
    behavior: 'smooth',
  });
  setActiveIndex(index);
}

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
};

const bulletStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-muted) 48%, transparent)',
  boxShadow: 'none',
  transform: 'scale(1)',
  transition: 'transform 160ms ease, background 160ms ease, box-shadow 160ms ease',
};

const bulletActiveStyle = {
  ...bulletStyle,
  background: 'var(--text)',
  boxShadow: '0 0 0 2px color-mix(in srgb, var(--text) 14%, transparent)',
  transform: 'scale(1.08)',
};

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'stretch',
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

const templateListStyle = {
  display: 'grid',
  gap: 8,
};

const templateRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '12px 14px',
  border: '1px solid var(--divider)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface)',
};

const templateCopyStyle = {
  display: 'grid',
  gap: 4,
};

const templateTitleStyle = {
  fontSize: '13px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-primary)',
};

const templateSubtitleStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-secondary)',
};

const templateMetaBaseStyle = {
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
};

const templateMetaActiveStyle = {
  ...templateMetaBaseStyle,
  color: 'var(--text-primary)',
  background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
};

const templateMetaMutedStyle = {
  ...templateMetaBaseStyle,
  color: 'var(--text-muted)',
};
