import styles from './Skeleton.module.css';

export function SkeletonBlock({
  className = '',
  width = '',
  height = '',
  radius = '',
  inline = false,
  'aria-hidden': ariaHidden = true,
}) {
  const style = {
    '--skeleton-width': width || undefined,
    '--skeleton-height': height || undefined,
    '--skeleton-radius': radius || undefined,
  };
  const classNames = [
    styles.block,
    inline ? styles.inline : '',
    className,
  ].filter(Boolean).join(' ');

  return <span className={classNames} style={style} aria-hidden={ariaHidden} />;
}

export function SkeletonText({
  lines = 1,
  width = '100%',
  lastWidth = '72%',
  className = '',
}) {
  const lineCount = Math.max(1, Number(lines) || 1);

  return (
    <span className={[styles.textStack, className].filter(Boolean).join(' ')} aria-hidden="true">
      {Array.from({ length: lineCount }).map((_, index) => (
        <SkeletonBlock
          key={index}
          width={index === lineCount - 1 ? lastWidth : width}
          height="0.72em"
          radius="999px"
        />
      ))}
    </span>
  );
}

export function SkeletonCircle({ size = '36px', className = '' }) {
  return (
    <SkeletonBlock
      className={className}
      width={size}
      height={size}
      radius="999px"
    />
  );
}

export function SkeletonCard({ children, className = '', compact = false }) {
  return (
    <div className={[styles.card, compact ? styles.cardCompact : '', className].filter(Boolean).join(' ')} aria-hidden="true">
      {children}
    </div>
  );
}

export function SkeletonRow({
  className = '',
  leading = true,
  action = true,
  lines = 2,
}) {
  return (
    <div className={[styles.row, className].filter(Boolean).join(' ')} aria-hidden="true">
      {leading ? <SkeletonCircle size="34px" /> : null}
      <span className={styles.rowCopy}>
        <SkeletonText lines={lines} width="82%" lastWidth="48%" />
      </span>
      {action ? <SkeletonCircle size="30px" /> : null}
    </div>
  );
}

export function SkeletonMetricGrid({ count = 4, className = '' }) {
  const itemCount = Math.max(1, Number(count) || 1);

  return (
    <div className={[styles.metricGrid, className].filter(Boolean).join(' ')} aria-hidden="true">
      {Array.from({ length: itemCount }).map((_, index) => (
        <SkeletonCard key={index} compact className={styles.metricCard}>
          <SkeletonCircle size="24px" />
          <SkeletonText lines={2} width="58%" lastWidth="74%" />
        </SkeletonCard>
      ))}
    </div>
  );
}

export function SkeletonSection({ rows = 3, className = '' }) {
  const rowCount = Math.max(1, Number(rows) || 1);

  return (
    <SkeletonCard className={[styles.section, className].filter(Boolean).join(' ')}>
      <div className={styles.sectionHeader}>
        <SkeletonCircle size="30px" />
        <span className={styles.sectionHeaderCopy}>
          <SkeletonBlock width="42%" height="12px" radius="999px" />
          <SkeletonBlock width="28%" height="8px" radius="999px" />
        </span>
      </div>
      <div className={styles.sectionRows}>
        {Array.from({ length: rowCount }).map((_, index) => (
          <SkeletonRow key={index} action={index % 2 === 0} />
        ))}
      </div>
    </SkeletonCard>
  );
}
