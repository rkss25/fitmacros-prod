import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Card from '../../../components/ui/Card';
import BottomComposer from '../../../components/ui/BottomComposer';

const MOBILE_BREAKPOINT_PX = 768;

export default function HeroSection({ widgets = [] }) {
  const isMobile = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [manageOpen, setManageOpen] = useState(false);

  const normalizedWidgets = useMemo(() => {
    return widgets.filter(Boolean);
  }, [widgets]);

  const shouldRenderPlaceholder = normalizedWidgets.length === 1;
  const displayWidgets = shouldRenderPlaceholder
    ? [
        ...normalizedWidgets,
        {
          key: 'hero-placeholder',
          node: <HeroPlaceholderCard onClick={() => setManageOpen(true)} />,
        },
      ]
    : normalizedWidgets;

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
                onClick={() => {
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
                }}
                style={{
                  ...bulletButtonStyle,
                  ...bulletStyle,
                  ...(index === activeIndex ? bulletActiveStyle : null),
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
                <HeroPlaceholderCard onClick={() => setManageOpen(true)} />
              </div>
            ) : null}
          </div>
        </div>
      )}

      <HeroManageComposer
        open={manageOpen}
        onClose={() => setManageOpen(false)}
      />
    </>
  );
}

function HeroPlaceholderCard({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={placeholderButtonStyle}
      aria-label="Add hero card"
    >
      <Card variant="flat" style={placeholderCardStyle}>
        <div style={placeholderBodyStyle}>
          <div style={placeholderContentStyle}>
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

function HeroManageComposer({ open, onClose }) {
  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Hero cards"
      subtitle="Calories stays fixed in the first slot. Additional hero templates will appear here as they are added in later phases."
      variant="config"
      width="460px"
    >
      <div style={composerListStyle}>
        <div style={composerOptionStyle(true)}>
          <div style={composerOptionCopyStyle}>
            <div style={composerOptionTitleStyle}>Calories</div>
            <div style={composerOptionDescriptionStyle}>
              Always visible and locked as the first hero card.
            </div>
          </div>
          <div style={composerOptionMetaStyle(true)}>Fixed</div>
        </div>

        <div style={comingSoonCardStyle}>
          <div style={comingSoonTitleStyle}>More hero templates coming soon</div>
          <div style={comingSoonCopyStyle}>
            This slot is now interactive, but no additional hero card is enabled in this phase yet.
          </div>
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

const heroSectionStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const carouselTrackStyle = {
  display: 'flex',
  gap: 'var(--space-3)',
  overflowX: 'auto',
  scrollSnapType: 'x mandatory',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
  WebkitOverflowScrolling: 'touch',
};

const carouselSlideStyle = {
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
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--text-muted) 10%, transparent)',
  transition: 'background 160ms ease, box-shadow 160ms ease, opacity 160ms ease',
};

const bulletActiveStyle = {
  background: 'var(--text)',
  boxShadow: '0 0 0 3px color-mix(in srgb, var(--text) 14%, transparent)',
};

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'stretch',
};

const heroGridCellStyle = {
  minWidth: 0,
};

const placeholderButtonStyle = {
  padding: 0,
  border: 'none',
  appearance: 'none',
  background: 'transparent',
  color: 'inherit',
  textAlign: 'inherit',
  cursor: 'pointer',
};

const placeholderCardStyle = {
  minHeight: 0,
  height: '100%',
  borderStyle: 'dashed',
  borderColor: 'color-mix(in srgb, var(--divider) 76%, transparent)',
  background: 'color-mix(in srgb, var(--surface) 60%, transparent)',
};

const placeholderBodyStyle = {
  minHeight: 174,
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

const placeholderContentStyle = {
  display: 'grid',
  gap: 10,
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

const composerListStyle = {
  display: 'grid',
  gap: 10,
};

const composerOptionStyle = (isActive) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  border: '1px solid var(--divider)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface)',
  padding: '12px 14px',
  opacity: isActive ? 1 : 0.72,
});

const composerOptionCopyStyle = {
  display: 'grid',
  gap: 3,
};

const composerOptionTitleStyle = {
  fontSize: '13px',
  lineHeight: 1.25,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-primary)',
};

const composerOptionDescriptionStyle = {
  fontSize: '12px',
  lineHeight: 1.4,
  color: 'var(--text-secondary)',
};

const composerOptionMetaStyle = (isActive) => ({
  fontSize: '11px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-medium)',
  color: isActive ? 'var(--text)' : 'var(--text-muted)',
  padding: '0 8px',
  minHeight: 22,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 999,
  border: '1px solid color-mix(in srgb, var(--divider) 88%, transparent)',
  background: 'color-mix(in srgb, var(--surface-elevated) 94%, transparent)',
  whiteSpace: 'nowrap',
});

const comingSoonCardStyle = {
  display: 'grid',
  gap: 4,
  padding: '12px 14px',
  borderRadius: 'var(--radius-md)',
  border: '1px dashed color-mix(in srgb, var(--divider) 76%, transparent)',
  background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
};

const comingSoonTitleStyle = {
  fontSize: '12px',
  lineHeight: 1.3,
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-primary)',
};

const comingSoonCopyStyle = {
  fontSize: '12px',
  lineHeight: 1.45,
  color: 'var(--text-secondary)',
};
