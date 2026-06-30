import { cloneElement, useCallback, useEffect, useRef, useState } from 'react';

import CarouselHoverNavOverlay from '../../../components/ui/CarouselHoverNavOverlay';
import TapFeedbackButton from '../../../components/ui/TapFeedbackButton';
import styles from './InsightsTrendSlideDeck.module.css';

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
      <div className={styles.desktopGrid}>
        {animatedSlides.map((slide) => (
          <div key={slide.key} className={styles.desktopGridCell}>
            {slide.node}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={[styles.section, 'analytics-carousel-hover-zone'].join(' ')} style={mobileSlideHeight ? { '--insights-trend-slide-min-height': `${mobileSlideHeight}px` } : undefined}>
      <CarouselHoverNavOverlay
        carouselRef={carouselRef}
        activeIndex={activeIndex}
        totalSlides={slides.length}
      />
      <div ref={carouselRef} className={styles.carouselTrack}>
        {animatedSlides.map((slide, index) => {
          const isNearActive = Math.abs(index - activeIndex) <= 1;
          return (
            <div
              key={slide.key}
              ref={(node) => { slideRefs.current[index] = node; }}
              className={styles.carouselSlide}
            >
              <div className={styles.carouselCardFrame}>
                {isNearActive ? slide.node : <div className={styles.lazyPlaceholder} />}
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.bulletRow}>
        {slides.map((slide, index) => (
          <TapFeedbackButton
            key={slide.key}
            aria-label={`Go to trend ${index + 1}`}
            aria-pressed={index === activeIndex}
            onClick={() => {
              scrollToSlide(index, carouselRef, slideRefs, setActiveIndex);
              setAnimationKey((current) => current + 1);
            }}
            className={[styles.bulletButton, index === activeIndex ? styles.bulletButtonActive : ''].filter(Boolean).join(' ')}
          />
        ))}
      </div>
      <div aria-hidden="true" className={styles.measureTrack}>
        {animatedSlides.map((slide, index) => (
          <div
            key={`measure-${slide.key}`}
            ref={(node) => { measureRefs.current[index] = node; }}
            className={styles.measureSlide}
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
