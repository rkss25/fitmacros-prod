/**
 * PublicCard — shared card primitive for all public page layouts.
 *
 * Variants:
 *   "default"  — standard bordered info card (sections, FAQ, features)
 *   "hub"      — support hub card with icon, hover bg, min-height for grid alignment
 *   "value"    — value strip cell — no border, just padding (used inside divided PublicGrid)
 *   "plan"     — pricing plan card — heavier padding, badge slot
 */
export default function PublicCard({
  variant = 'default',
  icon = null,
  eyebrow = null,
  title,
  body = null,
  bullets = [],
  onClick = null,
  children = null,
  style = {},
}) {
  const variantStyle =
    variant === 'hub' ? hubCardStyle :
    variant === 'value' ? valueCardStyle :
    variant === 'plan' ? planCardStyle :
    defaultCardStyle;

  const interactiveStyle = onClick ? clickableStyle : {};

  return (
    <div
      style={{ ...cardBaseStyle, ...variantStyle, ...interactiveStyle, ...style }}
      onClick={onClick || undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(e); } : undefined}
    >
      {icon ? <div style={iconStyle}>{icon}</div> : null}

      {eyebrow ? (
        <div style={eyebrowStyle}>{eyebrow}</div>
      ) : null}

      {title ? (
        <div style={titleStyle}>{title}</div>
      ) : null}

      {body ? (
        <p style={bodyStyle}>{body}</p>
      ) : null}

      {bullets.length > 0 ? (
        <ul style={bulletListStyle}>
          {bullets.map((item, i) => (
            <li key={i} style={bulletItemStyle}>
              <span style={bulletDotStyle} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {children}
    </div>
  );
}

const cardBaseStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  boxSizing: 'border-box',
  width: '100%',
};

const defaultCardStyle = {
  padding: '20px 22px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-lg)',
  background: 'var(--surface)',
};

const hubCardStyle = {
  padding: '24px',
  border: 'none',
  borderRadius: 0,
  background: 'transparent',
  minHeight: 130,
  transition: 'background 0.12s',
  cursor: 'pointer',
};

const valueCardStyle = {
  padding: '28px 28px',
  border: 'none',
  borderRadius: 0,
  background: 'transparent',
};

const planCardStyle = {
  padding: '32px 36px',
  border: 'none',
  borderRadius: 0,
  background: 'transparent',
};

const clickableStyle = {
  cursor: 'pointer',
};

const iconStyle = {
  fontSize: 18,
  color: 'var(--text-muted)',
  lineHeight: 1,
};

const eyebrowStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  opacity: 0.8,
};

const titleStyle = {
  fontSize: 'var(--type-size-body-strong)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
  lineHeight: 'var(--line-height-snug)',
};

const bodyStyle = {
  margin: 0,
  fontSize: 'var(--type-size-body)',
  color: 'var(--type-color-card-body)',
  lineHeight: 'var(--line-height-loose)',
};

const bulletListStyle = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gap: 8,
};

const bulletItemStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  fontSize: 'var(--type-size-body)',
  color: 'var(--type-color-card-body)',
  lineHeight: 'var(--line-height-loose)',
};

const bulletDotStyle = {
  width: 5,
  height: 5,
  borderRadius: '50%',
  background: 'var(--text-muted)',
  opacity: 0.5,
  flexShrink: 0,
  marginTop: 8,
};
