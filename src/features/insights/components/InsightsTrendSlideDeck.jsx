import { cloneElement, useCallback, useEffect, useRef, useState } from 'react';

import CarouselHoverNavOverlay from '../../../components/ui/CarouselHoverNavOverlay';

const MOBILE_BREAKPOINT_PX = 768;

export default function InsightsTrendSlideDeck({ slides }) {
  const isMobile = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const measureRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [mobileSlideHeight, setMobileSlideHeight] = useState(0);

  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, slides.length);
    measureRefs.current = measureRefs.current.slice(0, slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!isMobile) setMobileSlideHeight(0);
  }, [isMobile]);

  useEffect(() => {
    if (activeIndex > slides.length - 1) setActiveIndex(0);
  }, [activeIndex, slides.length]);

  useEffect(() => {
    setAnimationKey((current) => current + 1);
  }, []);

  const updateActiveIndex = useCallback(() => {
    const node = carouselRef.current;
    if (!node) return;
    const currentScrollLeft = node.scrollLeft;
    const offsets = slideRefs.current.slice(0, slides.length).map((slideNode) => slideNode?.offsetLeft ?? 0);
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
      setAnimationKey((value) => value + 1);
      return nearestIndex;
    });
  }, [slides.length]);

  useEffect(() => {
    if (!isMobile || !carouselRef.current) return undefined;
    const node = carouselRef.current;
    updateActiveIndex();
    node.addEventListener('scroll', updateActiveIndex, { passive: true });
    window.addEventListener('resize', updateActiveIndex);
    return () => {
      node.removeEventListener('scroll', updateActiveIndex);
      window.removeEventListener('resize', updateActiveIndex);
    };
  }, [isMobile, updateActiveIndex]);

  useEffect(() => {
    if (!isMobile || typeof window === 'undefined') return undefined;
    const updateHeight = () => {
      const nextHeight = measureRefs.current
        .slice(0, slides.length)
        .reduce((maxHeight, node) => {
          const height = Number(node?.offsetHeight || 0);
          return height > maxHeight ? height : maxHeight;
        }, 0);
      setMobileSlideHeight((current) => (current === nextHeight ? current : nextHeight));
    };
    const frameId = window.requestAnimationFrame(updateHeight);
    window.addEventListener('resize', updateHeight);
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateHeight);
      measureRefs.current.slice(0, slides.length).forEach((node) => {
        if (node) observer.observe(node);
      });
    }
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateHeight);
      observer?.disconnect();
    };
  }, [slides, isMobile]);

  const animatedSlides = slides.map((slide) => ({
    ...slide,
    node: slide.node?.type ? cloneElement(slide.node, { animationKey }) : slide.node,
  }));

  if (!isMobile) {
    return (
      <div style={desktopGridStyle}>
        {animatedSlides.map((slide) => (
          <div key={slide.key} style={desktopGridCellStyle}>
            {slide.node}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={sectionStyle} className="analytics-carousel-hover-zone">
      <CarouselHoverNavOverlay
        carouselRef={carouselRef}
        activeIndex={activeIndex}
        totalSlides={slides.length}
      />
      <div ref={carouselRef} style={carouselTrackStyle}>
        {animatedSlides.map((slide, index) => {
          const isNearActive = Math.abs(index - activeIndex) <= 1;
          return (
            <div
              key={slide.key}
              ref={(node) => { slideRefs.current[index] = node; }}
              style={carouselSlideStyle(mobileSlideHeight)}
            >
              <div style={carouselCardFrameStyle(mobileSlideHeight)}>
                {isNearActive ? slide.node : <div style={lazyPlaceholderStyle} />}
              </div>
            </div>
          );
        })}
      </div>
      <div style={bulletRowStyle}>
        {slides.map((slide, index) => (
          <button
            key={slide.key}
            type="button"
            aria-label={`Go to trend ${index + 1}`}
            aria-pressed={index === activeIndex}
            onClick={() => {
              scrollToSlide(index, carouselRef, slideRefs, setActiveIndex);
              setAnimationKey((current) => current + 1);
            }}
            style={index === activeIndex ? bulletActiveStyle : bulletButtonStyle}
          />
        ))}
      </div>
      <div aria-hidden="true" style={measureTrackStyle}>
        {animatedSlides.map((slide, index) => (
          <div
            key={`measure-${slide.key}`}
            ref={(node) => { measureRefs.current[index] = node; }}
            style={measureSlideStyle}
          >
            {slide.node}
          </div>
        ))}
      </div>
    </div>
  );
}

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT_PX : true
  ));

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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

const sectionStyle = { display: 'grid', gap: 'var(--space-3)', position: 'relative' };
const desktopGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'stretch',
  gridAutoRows: '1fr',
};
const desktopGridCellStyle = { display: 'flex', minWidth: 0 };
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
const lazyPlaceholderStyle = {
  width: '100%',
  minHeight: 200,
  borderRadius: 'var(--radius-lg)',
  background: 'var(--surface-soft)',
};
const bulletRowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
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
