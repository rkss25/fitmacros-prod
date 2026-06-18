import Card from '../Card';
import ChartMetricFooter from '../ChartMetricFooter';
import styles from './ChartCardFrame.module.css';

export default function ChartCardFrame({
  title = '',
  description = '',
  leadingAction = null,
  actions = null,
  topRightMeta = null,
  children,
  footerItems = [],
  className = '',
  footerClassName = '',
}) {
  const classNames = [styles.card, topRightMeta ? styles.hasTopRightMeta : '', className].filter(Boolean).join(' ');

  return (
    <Card variant="hero" className={classNames}>
      {topRightMeta ? <div className={styles.topRightMeta}>{topRightMeta}</div> : null}
      <div className={styles.headerRow}>
        {leadingAction ? <div className={styles.leadingAction}>{leadingAction}</div> : null}
        <div className={styles.titleRow}>
          <div className={styles.title}>{title}</div>
          {description ? <div className={styles.description}>{description}</div> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
      {children}
      <ChartMetricFooter items={footerItems} className={footerClassName} variant="chart" />
    </Card>
  );
}

export function ChartTooltip({ children }) {
  return <div className={styles.tooltip}>{children}</div>;
}

export function ChartTooltipLabel({ children }) {
  return <div className={styles.tooltipLabel}>{children}</div>;
}

export function ChartTooltipValue({ children }) {
  return <div className={styles.tooltipValue}>{children}</div>;
}

export function ChartTooltipTag({ children }) {
  return <div className={styles.tooltipTag}>{children}</div>;
}

export function ChartTooltipTotal({ children }) {
  return <div className={styles.tooltipTotal}>{children}</div>;
}

export function ChartTooltipNoData({ children = 'No data' }) {
  return <div className={styles.tooltipNoData}>{children}</div>;
}

export function ChartTooltipRow({ color, label, value }) {
  return (
    <div className={styles.tooltipRow}>
      <span className={styles.tooltipDot} style={{ '--chart-tooltip-dot-color': color }} />
      <span className={styles.tooltipSmallLabel}>{label}</span>
      <span className={styles.tooltipValueRow}>{value}</span>
    </div>
  );
}
