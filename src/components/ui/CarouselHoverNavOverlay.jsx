import { useCallback, useEffect } from 'react';

import IconButton from './IconButton';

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
        --icon-button-size: 32px;
        --icon-button-icon-size: 14px;
        --icon-button-color: var(--type-color-button);
        --icon-button-hover-color: var(--type-color-button);
        --icon-button-highlight-color: color-mix(in srgb, var(--accent) 34%, transparent);
        --icon-button-surface-background: color-mix(in srgb, var(--surface-elevated) 82%, var(--text) 12%);
        --icon-button-hover-background: color-mix(in srgb, var(--accent) 10%, var(--surface-elevated));
        position: absolute;
        top: calc(50% - 16px);
        pointer-events: auto;
        opacity: 0;
        transition: opacity 180ms ease, background-color 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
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

function NextChevron(props) {
  return <Chevron {...props} direction="next" />;
}

function PrevChevron(props) {
  return <Chevron {...props} direction="prev" />;
}

function Chevron({ direction = 'next', size = 14, strokeWidth = 1.8 }) {
  const isNext = direction === 'next';
  const path = isNext ? 'M5.25 3L9 7l-3.75 4' : 'M8.75 3L5 7l3.75 4';

  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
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
      <IconButton
        icon={PrevChevron}
        onClick={handlePrev}
        disabled={atStart}
        title="Previous trend"
        tabIndex={-1}
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--prev"
        surface="hover"
        highlight="hover"
        noPressEffect
      />
      <IconButton
        icon={NextChevron}
        onClick={handleNext}
        disabled={atEnd}
        title="Next trend"
        tabIndex={-1}
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--next"
        surface="hover"
        highlight="hover"
        noPressEffect
      />
    </div>
  );
}
