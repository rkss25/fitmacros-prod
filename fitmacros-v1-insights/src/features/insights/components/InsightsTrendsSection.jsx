import { cloneElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';
import CarouselHoverNavOverlay from '../../../components/ui/CarouselHoverNavOverlay';
import Card from '../../../components/ui/Card';
import CalorieHistoryHeroCard from '../../dashboard/components/hero/CalorieHistoryHeroCard';
import MacroTrendHeroCard from '../../dashboard/components/hero/MacroTrendHeroCard';
import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import {
  computeEngineStrictAdherencePercent,
} from '../../../core/engine/indexPublic';
import {
  buildSmartRangeDays,
  getAdherenceTone,
  getHeroTitleIcon,
  heroCardStyles,
  HERO_CHART_FRAME_HEIGHT,
} from '../../dashboard/components/hero/heroCardPrimitives';

const MOBILE_BREAKPOINT_PX = 768;
const MacroAdherenceTitleIcon = getHeroTitleIcon('Macro Adherence');
const ConsistencyTitleIcon = getHeroTitleIcon('Calorie Trend');
const INSIGHTS_CONSISTENCY_COLOR = '#6366F1';
const INSIGHTS_ADHERENCE_COLOR = '#14B8A6';

export default function InsightsTrendsSection({
  historyDays = [],
  activeTarget = null,
  range = null,
}) {
  const isMobile = useIsMobileViewport();
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);
  const measureRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [mobileSlideHeight, setMobileSlideHeight] = useState(0);

  // Filter history days to the active range
  const rangeDays = useMemo(() => {
    if (!range?.startDate || !range?.endDate) return historyDays;
    return (Array.isArray(historyDays) ? historyDays : []).filter((day) => {
      const dayKey = day?.dayId || day?.date;
      return dayKey >= range.startDate && dayKey <= range.endDate;
    });
  }, [historyDays, range]);

  const slides = useMemo(() => [
    {
      key: 'calorie-trend',
      node: (
        <CalorieHistoryHeroCard
          historyDays={rangeDays}
          targetKcal={Number(activeTarget?.kcal || 0)}
          mode="range"
        />
      ),
    },
    {
      key: 'macro-trend',
      node: (
        <MacroTrendHeroCard
          historyDays={rangeDays}
          mode="range"
        />
      ),
    },
    {
      key: 'macro-adherence',
      node: (
        <MacroAdherenceCard
          rangeDays={rangeDays}
          activeTarget={activeTarget}
        />
      ),
    },
    {
      key: 'consistency-adherence',
      node: (
        <ConsistencyAdherenceCard
          rangeDays={rangeDays}
          activeTarget={activeTarget}
        />
      ),
    },
  ], [rangeDays, activeTarget]);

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
    setAnimationKey((k) => k + 1);
  }, []);

  const updateActiveIndex = useCallback(() => {
    const node = carouselRef.current;
    if (!node) return;
    const currentScrollLeft = node.scrollLeft;
    const offsets = slideRefs.current
      .slice(0, slides.length)
      .map((n) => n?.offsetLeft ?? 0);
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
      setAnimationKey((k) => k + 1);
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
        .reduce((max, node) => {
          const h = Number(node?.offsetHeight || 0);
          return h > max ? h : max;
        }, 0);
      setMobileSlideHeight((c) => (c === nextHeight ? c : nextHeight));
    };
    const frameId = window.requestAnimationFrame(updateHeight);
    window.addEventListener('resize', updateHeight);
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateHeight);
      measureRefs.current.slice(0, slides.length).forEach((n) => { if (n) observer.observe(n); });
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

  return (
    <AnalyticsSectionFrame label="TRENDS">
      {isMobile ? (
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
                  setAnimationKey((k) => k + 1);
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
      ) : (
        <div style={desktopGridStyle}>
          {animatedSlides.map((slide) => (
            <div key={slide.key} style={desktopGridCellStyle}>
              {slide.node}
            </div>
          ))}
        </div>
      )}
    </AnalyticsSectionFrame>
  );
}

// ─── Macro Adherence Card ─────────────────────────────────────────────────────

function MacroAdherenceCard({ rangeDays = [], activeTarget = null, animationKey = 0 }) {
  const chartData = useMemo(() => {
    const smartDays = buildSmartRangeDays(rangeDays, Number(activeTarget?.kcal || 0));
    return smartDays.map((day) => {
      const raw = rangeDays.find((d) => (d?.dayId || d?.date) === day.dayId);
      const totals = raw?.totals || {};
      const hasData = day.kcal > 0;
      return {
        dayId: day.dayId,
        label: day.label,
        tooltipLabel: day.tooltipLabel,
        protein: hasData ? computeEngineStrictAdherencePercent(totals.proteinG, activeTarget?.proteinG) : 0,
        carbs: hasData ? computeEngineStrictAdherencePercent(totals.carbsG, activeTarget?.carbsG) : 0,
        fat: hasData ? computeEngineStrictAdherencePercent(totals.fatG, activeTarget?.fatG) : 0,
        hasData,
      };
    });
  }, [rangeDays, activeTarget]);

  const avg = useMemo(() => {
    const withData = chartData.filter((d) => d.hasData);
    if (!withData.length) return { protein: 0, carbs: 0, fat: 0, overall: 0 };
    const s = withData.reduce((a, d) => ({ protein: a.protein + d.protein, carbs: a.carbs + d.carbs, fat: a.fat + d.fat }), { protein: 0, carbs: 0, fat: 0 });
    const p = Math.round(s.protein / withData.length);
    const c = Math.round(s.carbs / withData.length);
    const f = Math.round(s.fat / withData.length);
    return { protein: p, carbs: c, fat: f, overall: Math.round((p + c + f) / 3) };
  }, [chartData]);

  const tone = getAdherenceTone(avg.overall);

  return (
    <Card variant="hero" style={heroCardStyles.card}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <MacroAdherenceTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Macro Adherence</div>
        </div>
        <div style={{ ...heroCardStyles.tonePill, color: tone.color, background: tone.background }}>
          {avg.overall}% Overall
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={axisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tickCount={3} tick={axisTickStyle} />
            <Tooltip content={<AdherenceTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="protein" stroke={DASHBOARD_CHART_COLORS.protein} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.protein }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="carbs" stroke={DASHBOARD_CHART_COLORS.carbs} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.carbs }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="fat" stroke={DASHBOARD_CHART_COLORS.fat} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.fat }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={footerGridStyle}>
        <FooterChip label="Protein" value={avg.protein} dotColor={DASHBOARD_CHART_COLORS.protein} />
        <FooterChip label="Carbs" value={avg.carbs} dotColor={DASHBOARD_CHART_COLORS.carbs} />
        <FooterChip label="Fat" value={avg.fat} dotColor={DASHBOARD_CHART_COLORS.fat} />
      </div>
    </Card>
  );
}

// ─── Consistency & Adherence Card ─────────────────────────────────────────────

function ConsistencyAdherenceCard({ rangeDays = [], activeTarget = null, animationKey = 0 }) {
  const chartData = useMemo(() => {
    const smartDays = buildSmartRangeDays(rangeDays, Number(activeTarget?.kcal || 0));
    return smartDays.map((day) => {
      const raw = rangeDays.find((d) => (d?.dayId || d?.date) === day.dayId);
      const hasData = day.kcal > 0;
      const calorieAdh = hasData ? computeEngineStrictAdherencePercent(raw?.totals?.kcal, activeTarget?.kcal) : 0;
      const proteinAdh = hasData ? computeEngineStrictAdherencePercent(raw?.totals?.proteinG, activeTarget?.proteinG) : 0;
      return {
        dayId: day.dayId,
        label: day.label,
        tooltipLabel: day.tooltipLabel,
        consistency: hasData ? calorieAdh : 0,
        adherence: hasData ? Math.round((calorieAdh + proteinAdh) / 2) : 0,
        hasData,
      };
    });
  }, [rangeDays, activeTarget]);

  const stats = useMemo(() => {
    const total = chartData.length;
    const logged = chartData.filter((d) => d.hasData).length;
    const withData = chartData.filter((d) => d.hasData);
    const avgConsistency = withData.length ? Math.round(withData.reduce((s, d) => s + d.consistency, 0) / withData.length) : 0;
    const avgAdherence = withData.length ? Math.round(withData.reduce((s, d) => s + d.adherence, 0) / withData.length) : 0;
    return { total, logged, avgConsistency, avgAdherence };
  }, [chartData]);

  const tone = getAdherenceTone(stats.avgAdherence);

  return (
    <Card variant="hero" style={heroCardStyles.card}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <ConsistencyTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Consistency & Adherence</div>
        </div>
        <div style={{ ...heroCardStyles.tonePill, color: tone.color, background: tone.background }}>
          {tone.label}
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={axisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tickCount={3} tick={axisTickStyle} />
            <Tooltip content={<ConsistencyTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="consistency" stroke={INSIGHTS_CONSISTENCY_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_CONSISTENCY_COLOR }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="adherence" stroke={INSIGHTS_ADHERENCE_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_ADHERENCE_COLOR }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={footerGridStyle}>
        <FooterChip label="Logged" value={`${stats.logged}/${stats.total}`} unit="" dotColor={null} />
        <FooterChip label="Consistency" value={stats.avgConsistency} dotColor={INSIGHTS_CONSISTENCY_COLOR} />
        <FooterChip label="Adherence" value={stats.avgAdherence} dotColor={INSIGHTS_ADHERENCE_COLOR} />
      </div>
    </Card>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function FooterChip({ label, value, unit = '%', dotColor = null }) {
  return (
    <div style={footerChipStyle}>
      <div style={chipLabelRowStyle}>
        {dotColor ? <span style={{ ...legendDotStyle, background: dotColor }} /> : null}
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={chipValueRowStyle}>
        <span style={heroCardStyles.compactFooterValue}>{value}</span>
        {unit && value !== '—' ? <span style={heroCardStyles.compactFooterUnit}>{unit}</span> : null}
      </div>
    </div>
  );
}

function AdherenceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div style={tooltipValueStyle}>Protein: {point.protein}%</div>
          <div style={tooltipValueStyle}>Carbs: {point.carbs}%</div>
          <div style={tooltipValueStyle}>Fat: {point.fat}%</div>
        </>
      ) : <div style={tooltipValueStyle}>No data</div>}
    </div>
  );
}

function ConsistencyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div style={tooltipValueStyle}>Consistency: {point.consistency}%</div>
          <div style={tooltipValueStyle}>Adherence: {point.adherence}%</div>
        </>
      ) : <div style={tooltipValueStyle}>No data</div>}
    </div>
  );
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT_PX : true
  ));
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const h = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX);
    h();
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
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

// ─── Styles ───────────────────────────────────────────────────────────────────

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

const chartWrapStyle = { height: HERO_CHART_FRAME_HEIGHT };

const footerGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const footerChipStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 9px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--text) 5%, transparent)',
  minWidth: 0,
};

const chipLabelRowStyle = { display: 'inline-flex', alignItems: 'center', gap: 4, minWidth: 0 };
const chipValueRowStyle = { display: 'flex', alignItems: 'baseline', gap: 4, minWidth: 0 };
const legendDotStyle = { width: 6, height: 6, borderRadius: 999, flexShrink: 0 };

const axisTickStyle = { fontSize: 9, fontWeight: 500, fill: 'var(--text-muted)', fontFamily: 'inherit' };

const tooltipStyle = {
  display: 'grid', gap: 4, minWidth: 88,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'var(--surface-elevated)',
  boxShadow: 'var(--shadow-sm)',
  padding: '8px 10px',
};
const tooltipLabelStyle = { fontSize: '11px', lineHeight: 1.2, color: 'var(--text-secondary)' };
const tooltipValueStyle = { fontSize: '12px', lineHeight: 1.2, fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' };

const bulletRowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const bulletButtonStyle = {
  padding: 0, border: 'none', appearance: 'none', cursor: 'pointer',
  width: 6, height: 6, borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-muted) 48%, transparent)',
  transition: 'transform 160ms ease, background 160ms ease',
};
const bulletActiveStyle = {
  ...bulletButtonStyle,
  background: 'var(--text)',
  boxShadow: '0 0 0 2px color-mix(in srgb, var(--text) 14%, transparent)',
  transform: 'scale(1.08)',
};
