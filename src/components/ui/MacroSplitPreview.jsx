import MiniStatCard from './MiniStatCard';
import { formatMacroSplitValue, getMacroSplitMetrics } from '../../lib/ui/macroSplit';

import styles from './MacroSplitPreview.module.css';

export default function MacroSplitPreview({ form = {}, title = 'Macro Split', subtitle = '' }) {
  const metricsWithPercentages = getMacroSplitMetrics(form).map((item) => ({
    ...item,
    width: `${item.widthPercent}%`,
  }));

  return (
    <div className={styles.container}>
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
