import { useEffect, useRef, useState } from 'react';
import InsightMasterChartCard from './InsightMasterChartCard';

const SWIPE_THRESHOLD_PX = 42;

export default function InsightsChartsCarousel({ charts = [], onOpenReport }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef(null);
  const safeIndex = Math.min(activeIndex, Math.max(charts.length - 1, 0));
  const activeChart = charts[safeIndex] || null;

  useEffect(() => {
    if (safeIndex !== activeIndex) {
      setActiveIndex(safeIndex);
    }
  }, [activeIndex, safeIndex]);

  if (!activeChart) {
    return null;
  }

  function showPrevious() {
    setActiveIndex((current) => Math.max(0, current - 1));
  }

  function showNext() {
    setActiveIndex((current) => Math.min(charts.length - 1, current + 1));
  }

  function handleTouchStart(event) {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartXRef.current === null) {
      return;
    }

    const endX = event.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) {
      return;
    }

    if (deltaX < 0) {
      showNext();
      return;
    }

    showPrevious();
  }

  return (
    <div style={wrapStyle}>
      <div style={hintRowStyle}>
        <span style={hintTextStyle}>
          {charts.length > 1 ? 'Swipe left or right to browse charts.' : 'Chart overview'}
        </span>
      </div>

      <div
        style={viewportStyle}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <InsightMasterChartCard chart={activeChart} onOpenReport={onOpenReport} />
      </div>

      {charts.length > 1 ? (
        <div style={dotsStyle}>
          {charts.map((chart, index) => (
            <button
              key={chart.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ${chart.title}`}
              style={{ ...dotStyle, ...(index === safeIndex ? activeDotStyle : null) }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  width: '100%',
};

const hintRowStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
};

const hintTextStyle = {
  color: 'var(--text-secondary)',
  fontSize: 'var(--text-xs)',
  fontWeight: 600,
};

const viewportStyle = {
  width: '100%',
};

const dotsStyle = {
  display: 'flex',
  justifyContent: 'center',
  gap: 'var(--space-1)',
};

const dotStyle = {
  width: 10,
  height: 10,
  borderRadius: 999,
  border: '1px solid var(--border)',
  background: 'var(--surface-elevated)',
};

const activeDotStyle = {
  background: 'var(--accent)',
  borderColor: 'var(--accent)',
};
