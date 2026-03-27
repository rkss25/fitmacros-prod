import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import InsightMasterChartCard from './InsightMasterChartCard';

export default function InsightsChartsCarousel({ charts = [], onOpenReport }) {
  const [activeIndex, setActiveIndex] = useState(0);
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

  return (
    <div style={wrapStyle}>
      <button
        type="button"
        onClick={() => setActiveIndex((current) => Math.max(0, current - 1))}
        disabled={safeIndex === 0}
        style={{ ...arrowStyle, left: -18, opacity: safeIndex === 0 ? 0.38 : 0.92 }}
        aria-label="Previous chart"
      >
        <ChevronLeft size={18} />
      </button>

      <div style={viewportStyle}>
        <InsightMasterChartCard chart={activeChart} onOpenReport={onOpenReport} />
      </div>

      <button
        type="button"
        onClick={() => setActiveIndex((current) => Math.min(charts.length - 1, current + 1))}
        disabled={safeIndex === charts.length - 1}
        style={{ ...arrowStyle, right: -18, opacity: safeIndex === charts.length - 1 ? 0.38 : 0.92 }}
        aria-label="Next chart"
      >
        <ChevronRight size={18} />
      </button>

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
  position: 'relative',
  display: 'grid',
  gap: 10,
  width: '100%',
};

const viewportStyle = { width: '100%' };

const arrowStyle = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  width: 36,
  height: 36,
  borderRadius: 999,
  border: '1px solid var(--border)',
  background: 'var(--surface-elevated)',
  color: 'var(--text-primary)',
  boxShadow: 'var(--shadow-sm)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2,
  cursor: 'pointer',
};

const dotsStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const dotStyle = { width: 8, height: 8, borderRadius: 999, border: 0, background: 'var(--divider)', padding: 0, cursor: 'pointer' };
const activeDotStyle = { width: 18, background: 'var(--accent)' };
