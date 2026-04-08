import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Card from '../../../components/ui/Card';
import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import CarouselHoverNavOverlay from '../../../components/ui/CarouselHoverNavOverlay';
import {
  analyticsWidgetChromeStyles,
} from '../../../components/ui/analyticsSurfacePrimitives';
import { buildInsightsTrendCards } from '../lib/insightsViewModel';

const MOBILE_BREAKPOINT_PX = 768;

export default function InsightsTrendsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
}) {
  const isMobileViewport = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const trendCards = useMemo(() => {
    return buildInsightsTrendCards({
      historyDays,
      activeTarget,
      range,
    });
  }, [activeTarget, historyDays, range]);

  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, trendCards.length);
  }, [trendCards.length]);

  useEffect(() => {
    if (activeIndex > trendCards.length - 1) {
      setActiveIndex(0);
    }
  }, [activeIndex, trendCards.length]);

  const updateActiveIndex = useCallback(() => {
    const node = carouselRef.current;

    if (!node) {
      return;
    }

    const currentScrollLeft = node.scrollLeft;
    const offsets = slideRefs.current
      .slice(0, trendCards.length)
      .map((slideNode) => slideNode?.offsetLeft ?? 0);

    if (!offsets.length) {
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

    setActiveIndex(nearestIndex);
  }, [trendCards.length]);

  useEffect(() => {
    const node = carouselRef.current;

    if (!node) {
      return undefined;
    }

    updateActiveIndex();
    node.addEventListener('scroll', updateActiveIndex, { passive: true });
    window.addEventListener('resize', updateActiveIndex);

    return () => {
      node.removeEventListener('scroll', updateActiveIndex);
      window.removeEventListener('resize', updateActiveIndex);
    };
  }, [updateActiveIndex]);

  return (
    <AnalyticsSectionFrame label="Trends">
      <div style={sectionStyle} className="analytics-carousel-hover-zone">
        {!isMobileViewport ? (
          <CarouselHoverNavOverlay
            carouselRef={carouselRef}
            activeIndex={activeIndex}
            totalSlides={trendCards.length}
          />
        ) : null}

        <div ref={carouselRef} style={carouselTrackStyle}>
          {trendCards.map((card, index) => (
            <div
              key={card.id}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              style={getCarouselSlideStyle(isMobileViewport)}
            >
              <Card variant="subtle" padding="12px" style={cardStyle}>
                <div style={cardHeaderStyle}>
                  <div style={analyticsWidgetChromeStyles.labelWrap}>
                    <span style={analyticsWidgetChromeStyles.label}>{card.title}</span>
                  </div>
                  <span style={analyticsWidgetChromeStyles.secondaryText}>{card.meta}</span>
                </div>

                <div style={summaryBlockStyle}>
                  <div style={summaryValueStyle}>{card.value}</div>
                  <div style={analyticsWidgetChromeStyles.secondaryText}>
                    {card.subtitle}
                  </div>
                </div>

                <div style={chartFrameStyle}>
                  {card.chartType === 'line' ? (
                    <LineTrendChart card={card} />
                  ) : (
                    <MacroSplitDonut card={card} />
                  )}
                </div>
              </Card>
            </div>
          ))}
        </div>

        <div style={bulletRowStyle} aria-label="Insights trend pagination">
          {trendCards.map((card, index) => (
            <button
              key={card.id}
              type="button"
              aria-label={`Go to trend card ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => scrollToSlide(index, carouselRef, slideRefs, setActiveIndex)}
              style={index === activeIndex ? bulletActiveStyle : bulletButtonStyle}
            />
          ))}
        </div>
      </div>
    </AnalyticsSectionFrame>
  );
}

function LineTrendChart({ card }) {
  const yDomain = useMemo(() => {
    const values = (card.data || []).map((point) => Number(point?.value || 0));
    const targetValue = Number(card.targetValue || 0);
    const highestValue = Math.max(...values, targetValue, 0);

    if (!highestValue) {
      return [0, card.unit === ' entries' ? 3 : 100];
    }

    const paddedMax = highestValue * 1.15;
    const roundedStep = card.unit === ' entries' ? 1 : card.unit === 'g' ? 10 : 100;
    const roundedMax = Math.ceil(paddedMax / roundedStep) * roundedStep;

    return [0, Math.max(roundedMax, roundedStep)];
  }, [card.data, card.targetValue, card.unit]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={card.data} margin={{ top: 8, right: 12, left: -28, bottom: 0 }}>
        <CartesianGrid
          vertical={false}
          stroke="color-mix(in srgb, var(--text) 7%, transparent)"
        />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          interval={0}
          padding={{ right: 8 }}
          tick={axisTickStyle}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          domain={yDomain}
          tickCount={3}
          tick={axisTickStyle}
        />
        <Tooltip
          content={<LineTooltip unit={card.unit} />}
          cursor={{
            stroke: 'color-mix(in srgb, var(--text) 15%, transparent)',
            strokeWidth: 1,
          }}
        />
        {card.targetValue > 0 ? (
          <Line
            type="monotone"
            dataKey="target"
            stroke="color-mix(in srgb, var(--text) 25%, transparent)"
            strokeDasharray="3 3"
            strokeWidth={1}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        ) : null}
        <Line
          type="monotone"
          dataKey="value"
          stroke={card.color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3, strokeWidth: 0, fill: card.color }}
          isAnimationActive
          animationDuration={680}
          animationEasing="ease-out"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function MacroSplitDonut({ card }) {
  return (
    <div style={donutLayoutStyle}>
      <div style={donutWrapStyle}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<MacroSplitTooltip />} />
            <Pie
              data={card.data}
              dataKey="value"
              nameKey="label"
              innerRadius="58%"
              outerRadius="86%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            >
              {card.data.map((item) => (
                <Cell key={item.id} fill={item.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={legendStyle}>
        {card.data.map((item) => (
          <div key={item.id} style={legendRowStyle}>
            <div style={legendLabelStyle}>
              <span style={{ ...legendDotStyle, background: item.color }} />
              <span style={legendNameStyle}>{item.label}</span>
            </div>
            <span style={legendValueStyle}>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload.find((entry) => entry.dataKey === 'value')?.payload;

  if (!point) {
    return null;
  }

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.tooltipLabel || point.dayId}</div>
      <div style={tooltipValueStyle}>
        {point.value > 0 ? `${point.value}${unit}` : 'No data'}
      </div>
    </div>
  );
}

function MacroSplitTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;

  if (!point) {
    return null;
  }

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.label}</div>
      <div style={tooltipValueStyle}>{point.value}%</div>
      <div style={tooltipMetaStyle}>{point.subtitle}</div>
    </div>
  );
}

function useIsMobileViewport() {
  const [isMobileViewport, setIsMobileViewport] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT_PX : true
  ));

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleResize = () => {
      setIsMobileViewport(window.innerWidth < MOBILE_BREAKPOINT_PX);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobileViewport;
}

function scrollToSlide(index, carouselRef, slideRefs, setActiveIndex) {
  const node = carouselRef.current;
  const slideNode = slideRefs.current[index];

  if (!node || !slideNode) {
    return;
  }

  node.scrollTo({ left: slideNode.offsetLeft, behavior: 'smooth' });
  setActiveIndex(index);
}

function getCarouselSlideStyle(isMobileViewport) {
  return {
    display: 'flex',
    flex: isMobileViewport ? '0 0 100%' : '0 0 calc(50% - 6px)',
    width: isMobileViewport ? '100%' : 'calc(50% - 6px)',
    minWidth: 0,
    scrollSnapAlign: 'start',
  };
}

const sectionStyle = {
  display: 'grid',
  gap: 12,
};

const carouselTrackStyle = {
  display: 'flex',
  alignItems: 'stretch',
  gap: 12,
  overflowX: 'auto',
  scrollSnapType: 'x mandatory',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'auto',
  overscrollBehaviorX: 'contain',
};

const cardStyle = {
  display: 'grid',
  gap: 10,
  minHeight: 238,
  width: '100%',
};

const cardHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

const summaryBlockStyle = {
  display: 'grid',
  gap: 4,
};

const summaryValueStyle = {
  fontSize: '16px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-primary)',
};

const chartFrameStyle = {
  minHeight: 128,
  height: 128,
};

const donutLayoutStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 120px) minmax(0, 1fr)',
  gap: 12,
  alignItems: 'center',
};

const donutWrapStyle = {
  width: '100%',
  height: 120,
};

const legendStyle = {
  display: 'grid',
  gap: 8,
};

const legendRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const legendLabelStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  minWidth: 0,
};

const legendDotStyle = {
  width: 8,
  height: 8,
  borderRadius: '999px',
  flexShrink: 0,
};

const legendNameStyle = {
  fontSize: '12px',
  lineHeight: 1.2,
  color: 'var(--text-secondary)',
};

const legendValueStyle = {
  fontSize: '12px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-primary)',
};

const axisTickStyle = {
  fontSize: 11,
  fill: 'var(--text-secondary)',
};

const tooltipStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 88,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'var(--surface-elevated)',
  boxShadow: 'var(--shadow-sm)',
  padding: '8px 10px',
};

const tooltipLabelStyle = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'var(--text-secondary)',
};

const tooltipValueStyle = {
  fontSize: '12px',
  lineHeight: 1.2,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-primary)',
};

const tooltipMetaStyle = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'var(--text-secondary)',
};

const bulletRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};

const bulletButtonStyle = {
  width: 8,
  height: 8,
  border: 'none',
  borderRadius: '999px',
  padding: 0,
  background: 'color-mix(in srgb, var(--text) 16%, transparent)',
  cursor: 'pointer',
};

const bulletActiveStyle = {
  ...bulletButtonStyle,
  background: 'var(--accent)',
};
