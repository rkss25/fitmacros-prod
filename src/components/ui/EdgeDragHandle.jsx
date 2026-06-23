import styles from './EdgeDragHandle.module.css';

const EDGE_CLASS_NAMES = {
  top: styles.edgeTop,
  right: styles.edgeRight,
};

export default function EdgeDragHandle({
  edge = 'top',
  ariaLabel,
  className = '',
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}) {
  const edgeClassName = EDGE_CLASS_NAMES[edge] || EDGE_CLASS_NAMES.top;

  return (
    <div
      className={[styles.root, edgeClassName, className].filter(Boolean).join(' ')}
      aria-label={ariaLabel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div className={styles.indicator} aria-hidden="true" />
    </div>
  );
}
