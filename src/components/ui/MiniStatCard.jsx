import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import styles from './MiniStatCard.module.css';

export default function MiniStatCard({
  icon: Icon,
  label,
  value,
  iconTone = 'default',
  className = '',
  style = {},
  expandable = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef(null);
  const rootClassName = [styles.card, expandable ? styles.clickableCard : '', className]
    .filter(Boolean)
    .join(' ');
  const ariaLabel = getMetricLabel(label, value);

  useEffect(() => {
    if (!expanded || typeof document === 'undefined') {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus?.();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setExpanded(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded]);

  const content = (
    <>
      <MiniStatCardInner icon={Icon} iconTone={iconTone} label={label} value={value} />
      {expandable && expanded ? (
        <ExpandedMiniStatCard
          dialogRef={dialogRef}
          icon={Icon}
          iconTone={iconTone}
          label={label}
          value={value}
          ariaLabel={ariaLabel}
          onClose={() => setExpanded(false)}
        />
      ) : null}
    </>
  );

  if (expandable) {
    return (
      <button
        type="button"
        className={rootClassName}
        style={style}
        onClick={() => setExpanded(true)}
        aria-label={ariaLabel || undefined}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={rootClassName} style={style}>
      {content}
    </div>
  );
}

function MiniStatCardInner({ icon: Icon, iconTone, label, value }) {
  return (
    <>
      <div className={styles.labelRow}>
        {Icon ? (
          <span className={styles.iconWrap} data-tone={iconTone}>
            <Icon size={12} strokeWidth={2.45} />
          </span>
        ) : null}
        <span className={styles.label}>{label}</span>
      </div>

      <div className={styles.value}>{value}</div>
    </>
  );
}

function ExpandedMiniStatCard({
  dialogRef,
  icon: Icon,
  iconTone,
  label,
  value,
  ariaLabel,
  onClose,
}) {
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className={styles.modalOverlay}
      role="presentation"
      onMouseDown={onClose}
      onTouchStart={onClose}
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || 'Metric details'}
        tabIndex={-1}
        className={styles.modalPanel}
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.expandedCard}>
          <div className={styles.expandedLabelRow}>
            {Icon ? (
              <span className={styles.expandedIconWrap} data-tone={iconTone}>
                <Icon size={18} strokeWidth={2.45} />
              </span>
            ) : null}
            <span className={styles.expandedLabel}>{label}</span>
          </div>
          <div className={styles.expandedValue}>{value}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function getMetricLabel(label, value) {
  const labelText = typeof label === 'string' ? label : '';
  const valueText = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  return [labelText, valueText].filter(Boolean).join(': ');
}
