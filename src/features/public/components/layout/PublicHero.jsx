import Button from '../../../../components/ui/Button';

export default function PublicHero({
  tag = null,
  headline,
  sub,
  ctas = [],
  note = null,
}) {
  return (
    <div className="fm-public-hero">
      {tag ? (
        <div className="fm-public-hero__tag-wrap">
          <div className="fm-public-hero__tag">
            <span className="fm-public-hero__tag-dot" />
            {tag}
          </div>
        </div>
      ) : null}

      <h1 className="fm-public-hero__title">{headline}</h1>

      {sub ? <p className="fm-public-hero__subtitle">{sub}</p> : null}

      {ctas.length > 0 ? (
        <div className="fm-public-hero__ctas">
          {ctas.map((cta, index) => (
            <Button
              key={cta.label || index}
              className="fm-public-hero__cta"
              variant={cta.variant === 'secondary' ? 'secondary' : 'primary'}
              onClick={cta.onClick}
            >
              {cta.label}
            </Button>
          ))}
        </div>
      ) : null}

      {note ? (
        <div className="fm-public-hero__note">
          {note.split('·').map((part, index, parts) => (
            <span key={index} className="fm-public-hero__note-part">
              <span>{part.trim()}</span>
              {index < parts.length - 1 ? <span className="fm-public-hero__separator">·</span> : null}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
