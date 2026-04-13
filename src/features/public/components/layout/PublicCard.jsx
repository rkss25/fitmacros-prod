/**
 * PublicCard — single public card primitive family.
 *
 * Variants:
 *   "default"       — standard bordered info card (sections, FAQ, features)
 *   "value"         — value-strip cell — no border, flush padding (inside divided PublicGrid)
 *   "hub"           — support hub nav card — borderless, hover-bg, min-height for alignment
 *   "hub-link"      — named alias for hub, used in InfoPageScreen support routes
 *   "plan"          — pricing plan card — heavier padding, badge/price slot
 *   "feature"       — feature deep-dive content block — no border, flush sides
 *   "article-preview" — editorial article card — padded, has meta row slot
 *   "roadmap-item"  — roadmap stage card — compact, may show a tag pill
 *   "legal-section" — legal/help document section — clean prose layout
 *   "auth-panel"    — auth feature list panel — no border, lighter surface
 *
 * All variants share the same base structure: icon, eyebrow, title, body,
 * bullets, and a children pass-through for slot content.
 */

export default function PublicCard({
  variant = 'default',
  icon = null,
  eyebrow = null,
  title = null,
  body = null,
  bullets = [],
  onClick = null,
  children = null,
  style = {},
}) {
  const variantStyle = VARIANT_STYLES[variant] ?? VARIANT_STYLES.default;
  const interactiveStyle = onClick ? clickableStyle : {};

  return (
    <div
      style={{ ...baseStyle, ...variantStyle, ...interactiveStyle, ...style }}
      onClick={onClick || undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(e); } : undefined}
    >
      {icon ? <div style={iconWrapStyle}>{icon}</div> : null}
      {eyebrow ? <div style={eyebrowStyle}>{eyebrow}</div> : null}
      {title ? <div style={titleStyle}>{title}</div> : null}
      {body ? <p style={bodyStyle}>{body}</p> : null}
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

// ── BASE ───────────────────────────────────────────────────────────────────────
const baseStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  boxSizing: 'border-box',
  width: '100%',
};

// ── VARIANTS ───────────────────────────────────────────────────────────────────
const VARIANT_STYLES = {
  // Standard bordered card — info, FAQ, feature bullet lists
  default: {
    padding: '20px 22px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface)',
  },

  // Inside divided grid strips — no border or bg of its own
  value: {
    padding: '28px',
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
  },

  // Support hub nav card — borderless, hover effect, min-height
  hub: {
    padding: '24px',
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
    minHeight: 130,
    transition: 'background 0.12s',
  },

  // Named alias — same as hub
  'hub-link': {
    padding: '24px',
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
    minHeight: 130,
    transition: 'background 0.12s',
  },

  // Pricing plan card — inside divided grid, heavier internal padding
  plan: {
    padding: '28px 24px',
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
  },

  // Feature deep-dive block — no border, flush left
  feature: {
    padding: '0',
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
  },

  // Editorial article preview — bordered, padded
  'article-preview': {
    padding: '24px',
    border: 'none',
    borderRadius: 0,
    background: 'var(--bg)',
  },

  // Roadmap stage item card — compact bordered
  'roadmap-item': {
    padding: '20px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface)',
  },

  // Legal/help document section — clean prose, no border
  'legal-section': {
    padding: '20px 22px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface)',
  },

  // Auth feature list — no border, lighter
  'auth-panel': {
    padding: 0,
    border: 'none',
    borderRadius: 0,
    background: 'transparent',
  },
};

const clickableStyle = {
  cursor: 'pointer',
};

// ── SHARED SLOT STYLES ─────────────────────────────────────────────────────────
const iconWrapStyle = {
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
