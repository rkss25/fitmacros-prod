import { useCallback, useEffect } from 'react';

import ScrollDownIndicator from './ScrollDownIndicator';

const CAROUSEL_NAV_STYLE_ID = 'analytics-carousel-nav-styles';

function injectCarouselNavStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(CAROUSEL_NAV_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = CAROUSEL_NAV_STYLE_ID;
  style.textContent = `
    .analytics-carousel-nav-overlay {
      display: none;
    }

    @media (hover: hover) and (pointer: fine) {
      .analytics-carousel-hover-zone {
        position: relative;
      }

      .analytics-carousel-nav-overlay {
        display: block;
        position: absolute;
        inset: 0;
        bottom: calc(var(--space-3, 12px) + 22px);
        pointer-events: none;
        z-index: 2;
      }

      .analytics-carousel-nav-btn {
        position: absolute;
        top: calc(50% - 19px);
        pointer-events: auto;
        opacity: 0;
        transition: opacity 180ms ease;
      }

      .analytics-carousel-hover-zone:hover .analytics-carousel-nav-btn {
        opacity: 1;
      }

      .analytics-carousel-nav-btn--prev {
        left: 8px;
      }

      .analytics-carousel-nav-btn--next {
        right: 8px;
      }

      .analytics-carousel-nav-btn[disabled] {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);
}

export default function CarouselHoverNavOverlay({ carouselRef, activeIndex, totalSlides }) {
  useEffect(() => {
    injectCarouselNavStyles();
  }, []);

  const atStart = activeIndex === 0;
  const atEnd = activeIndex === totalSlides - 1;

  const handlePrev = useCallback((event) => {
    event.preventDefault();
    const node = carouselRef.current;
    if (!node) return;
    const slideWidth = node.offsetWidth;
    node.scrollBy({ left: -slideWidth, behavior: 'smooth' });
  }, [carouselRef]);

  const handleNext = useCallback((event) => {
    event.preventDefault();
    const node = carouselRef.current;
    if (!node) return;
    const slideWidth = node.offsetWidth;
    node.scrollBy({ left: slideWidth, behavior: 'smooth' });
  }, [carouselRef]);

  return (
    <div className="analytics-carousel-nav-overlay" aria-hidden="true">
      <ScrollDownIndicator
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--prev"
        direction="left"
        onClick={handlePrev}
        disabled={atStart}
        tabIndex={-1}
        label="Previous trend chart"
      />
      <ScrollDownIndicator
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--next"
        direction="right"
        onClick={handleNext}
        disabled={atEnd}
        tabIndex={-1}
        label="Next trend chart"
      />
    </div>
  );
}
