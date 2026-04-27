/**
 * PublicCard — single public card primitive family.
 *
 * Variants:
 *   "default"         — standard bordered info card (sections, FAQ, features)
 *   "value"           — value-strip cell — no border, flush padding (inside divided PublicGrid)
 *   "hub"             — support hub nav card — borderless, hover-bg, min-height for alignment
 *   "hub-link"        — named alias for hub, used in InfoPageScreen support routes
 *   "plan"            — pricing plan card — heavier padding, badge/price slot
 *   "feature"         — feature deep-dive content block — no border, flush sides
 *   "article-preview" — editorial article card — padded, has meta row slot
 *   "roadmap-item"    — roadmap stage card — compact, may show a tag pill
 *   "legal-section"   — legal/help document section — clean prose layout
 *   "auth-panel"      — auth feature list panel — no border, lighter surface
 *
 * All variants share the same base structure: icon, eyebrow, title, body,
 * bullets, and a children pass-through for slot content.
 */

const VARIANT_CLASS_NAMES = {
  default: 'fm-public-card--default',
  value: 'fm-public-card--value',
  hub: 'fm-public-card--hub',
  'hub-link': 'fm-public-card--hub',
  plan: 'fm-public-card--plan',
  feature: 'fm-public-card--feature',
  'article-preview': 'fm-public-card--article-preview',
  'roadmap-item': 'fm-public-card--roadmap-item',
  'legal-section': 'fm-public-card--legal-section',
  'auth-panel': 'fm-public-card--auth-panel',
};

export default function PublicCard({
  variant = 'default',
  icon = null,
  eyebrow = null,
  title = null,
  body = null,
  bullets = [],
  onClick = null,
  children = null,
}) {
  const variantClass = VARIANT_CLASS_NAMES[variant] ?? VARIANT_CLASS_NAMES.default;
  const interactiveClass = onClick ? ' fm-public-card--interactive' : '';

  return (
    <div
      className={`fm-public-card ${variantClass}${interactiveClass}`}
      onClick={onClick || undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(e); } : undefined}
    >
      {icon ? <div className="fm-public-card__icon">{icon}</div> : null}
      {eyebrow ? <div className="fm-public-card__eyebrow">{eyebrow}</div> : null}
      {title ? <div className="fm-public-card__title">{title}</div> : null}
      {body ? <p className="fm-public-card__body">{body}</p> : null}
      {bullets.length > 0 ? (
        <ul className="fm-public-card__bullet-list">
          {bullets.map((item, i) => (
            <li key={i} className="fm-public-card__bullet-item">
              <span className="fm-public-card__bullet-dot" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </div>
  );
}
