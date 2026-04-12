import { useCallback, useEffect } from 'react';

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
        top: calc(50% - 16px);
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid var(--border);
        background: var(--surface-elevated);
        color: var(--type-color-button);
        cursor: pointer;
        opacity: 0;
        transition: opacity 180ms ease, background 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
        overflow: visible;
      }

      .analytics-carousel-hover-zone:hover .analytics-carousel-nav-btn {
        opacity: 1;
      }

      .analytics-carousel-nav-btn:hover {
        background: color-mix(in srgb, var(--accent) 12%, var(--surface-elevated));
        border-color: color-mix(in srgb, var(--accent) 30%, var(--divider));
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 8%, transparent) inset, var(--shadow-sm);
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

function Chevron({ direction = 'next' }) {
  const isNext = direction === 'next';
  const path = isNext ? 'M4.5 2L8 6l-3.5 4' : 'M7.5 2L4 6l3.5 4';

  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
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
      <button
        type="button"
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--prev"
        onClick={handlePrev}
        disabled={atStart}
        tabIndex={-1}
      >
        <Chevron direction="prev" />
      </button>
      <button
        type="button"
        className="analytics-carousel-nav-btn analytics-carousel-nav-btn--next"
        onClick={handleNext}
        disabled={atEnd}
        tabIndex={-1}
      >
        <Chevron direction="next" />
      </button>
    </div>
  );
}
