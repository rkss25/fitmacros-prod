import { useLayoutEffect, useRef, useState } from 'react';

import ValueInfoPopover from './ValueInfoPopover';
import styles from './ChartMetricFooter.module.css';

export default function ChartMetricFooter({
  items = [],
  className = '',
  variant = 'overview',
  interactive = null,
}) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];
  const resolvedVariant = variant === 'chart' ? 'chart' : 'overview';
  const isInteractive = interactive === null ? resolvedVariant === 'chart' : Boolean(interactive);

  if (!safeItems.length) {
    return null;
  }

  return (
    <div
      className={[
        styles.grid,
        resolvedVariant === 'chart' ? styles.chartGrid : styles.overviewGrid,
        className,
      ].filter(Boolean).join(' ')}
      data-metric-footer-variant={resolvedVariant}
    >
      {safeItems.map((item) => (
        <ChartMetricFooterItem
          key={item.key || item.label}
          label={item.label}
          value={item.value}
          unit={item.unit}
          dotColor={item.dotColor}
          icon={item.icon}
          iconColor={item.iconColor}
          variant={resolvedVariant}
          interactive={isInteractive}
        />
      ))}
    </div>
  );
}

export function ChartMetricFooterItem({
  label,
  value,
  unit = '',
  dotColor = '',
  icon: Icon,
  iconColor = '',
  variant = 'overview',
  interactive = false,
}) {
  const itemRef = useRef(null);
  const labelRef = useRef(null);
  const valueRef = useRef(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const safeLabel = String(label ?? '');
  const safeValue = value === null || value === undefined ? '—' : String(value);
  const safeUnit = String(unit || '');
  const fullValue = [safeValue, safeUnit].filter(Boolean).join(' ');
  const hasUnit = Boolean(safeUnit) && safeValue !== '—';
  const resolvedVariant = variant === 'chart' ? 'chart' : 'overview';

  useLayoutEffect(() => {
    function syncOverflow() {
      const labelEl = labelRef.current;
      const valueEl = valueRef.current;
      setHasOverflow(Boolean(
        (labelEl && labelEl.scrollWidth > labelEl.clientWidth + 1) ||
        (valueEl && valueEl.scrollWidth > valueEl.clientWidth + 1)
      ));
    }

    syncOverflow();

    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(syncOverflow)
      : null;

    if (observer && itemRef.current) {
      observer.observe(itemRef.current);
    }

    window.addEventListener('resize', syncOverflow);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncOverflow);
    };
  }, [safeLabel, fullValue]);

  const content = (
    <>
      <div className={styles.labelRow}>
        {Icon ? (
          <span
            className={styles.iconWrap}
            style={iconColor ? { '--chart-footer-marker-color': iconColor } : undefined}
            aria-hidden="true"
          >
            <Icon size={11} strokeWidth={2} />
          </span>
        ) : dotColor ? (
          <span
            className={styles.dot}
            style={{ '--chart-footer-marker-color': dotColor }}
            aria-hidden="true"
          />
        ) : null}
        <span ref={labelRef} className={styles.label}>{safeLabel}</span>
      </div>
      <div ref={valueRef} className={styles.valueRow}>
        <span className={styles.value}>{safeValue}</span>
        {hasUnit ? <span className={styles.unit}>{safeUnit}</span> : null}
      </div>
    </>
  );

  const shouldEnableDetails = Boolean(interactive || hasOverflow);

  return (
    <ValueInfoPopover
      enabled={shouldEnableDetails}
      label={safeLabel}
      value={fullValue}
      className={[
        styles.item,
        resolvedVariant === 'chart' ? styles.chartItem : styles.overviewItem,
      ].filter(Boolean).join(' ')}
    >
      <span ref={itemRef} className={styles.itemInner}>{content}</span>
    </ValueInfoPopover>
  );
}
