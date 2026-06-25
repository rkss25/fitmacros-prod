import MiniStatCard from './MiniStatCard';
import { formatNumber } from '../../lib/utils/format';
import { formatMacroSplitValue, getMacroSplitMetrics } from '../../lib/ui/macroSplit';

import styles from './MacroSplitPreview.module.css';

export default function MacroSplitPreview({ form = {}, title = 'Macro Split', subtitle = '', variant = 'cards', kcal = 0, className = '', align = 'center' }) {
  const metricsWithPercentages = getMacroSplitMetrics(form).map((item) => ({
    ...item,
    width: `${item.widthPercent}%`,
  }));

  if (variant === 'details') {
    return (
      <div className={[styles.container, styles.detailsContainer, align === 'start' ? styles.detailsContainerStart : '', className].filter(Boolean).join(' ')}>
        <MacroDonut kcal={kcal} metrics={metricsWithPercentages} />
        <div className={styles.detailsList}>
          {metricsWithPercentages.map((metric) => (
            <div key={metric.key} className={styles.detailsRow}>
              <span className={styles.detailsLabelWrap}>
                <span className={styles.detailsDot} style={{ '--macro-card-color': metric.color }} aria-hidden="true" />
                <span className={styles.detailsLabel}>{metric.label}</span>
              </span>
              <span className={styles.detailsValue}>{formatMacroSplitValue(metric.grams)}g ({metric.percentage}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={[styles.container, className].filter(Boolean).join(' ')}>
      <div className={styles.header}>
        <div className={styles.title}>{title}</div>
        {subtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
      </div>

      <div className={styles.barTrack} aria-hidden="true">
        {metricsWithPercentages.map((metric) => (
          <div
            key={metric.key}
            className={styles.barSegment}
            style={{
              '--macro-split-segment-width': metric.width,
              '--macro-split-segment-color': metric.color,
            }}
          />
        ))}
      </div>

      <div className={styles.cardsGrid}>
        {metricsWithPercentages.map((metric) => (
          <MiniStatCard
            key={metric.key}
            label={<MacroCardLabel color={metric.color} text={metric.label} />}
            value={`${formatMacroSplitValue(metric.grams)}g • ${metric.percentage}%`}
            className={styles.macroCard}
          />
        ))}
      </div>
    </div>
  );
}


function MacroDonut({ kcal, metrics }) {
  const gradient = buildMacroDonutGradient(metrics);
  return (
    <div className={styles.detailsDonut} style={{ '--macro-split-donut-gradient': gradient }}>
      <div className={styles.detailsDonutCenter}>
        <span className={styles.detailsDonutValue}>{formatNumber(kcal)}</span>
        <span className={styles.detailsDonutUnit}>kcal</span>
      </div>
    </div>
  );
}

function buildMacroDonutGradient(metrics) {
  const filledMetrics = metrics.filter((metric) => Number(metric.percentage || 0) > 0);
  if (!filledMetrics.length) {
    return 'conic-gradient(var(--subtle-darker-background) 0 100%)';
  }

  let current = 0;
  const segments = [];
  filledMetrics.forEach((metric, index) => {
    const next = index === filledMetrics.length - 1 ? 100 : current + Number(metric.percentage || 0);
    segments.push(`${metric.color} ${current}% ${next}%`);
    current = next;
  });
  return `conic-gradient(${segments.join(', ')})`;
}

function MacroCardLabel({ color, text }) {
  return (
    <span
      className={styles.macroCardLabelWrap}
      style={{ '--macro-card-color': color }}
    >
      <span className={styles.macroCardDot} />
      <span className={styles.macroCardLabelText}>{text}</span>
    </span>
  );
}
