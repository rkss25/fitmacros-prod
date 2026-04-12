import Button from '../../../../components/ui/Button';

export default function PublicHero({
  tag = null,
  headline,
  sub,
  ctas = [],
  note = null,
}) {
  return (
    <div style={heroShellStyle}>
      <style>{responsiveCSS}</style>

      {tag ? (
        <div className="fm-hero-tag-wrap">
          <div style={tagStyle}>
            <span style={tagDotStyle} />
            {tag}
          </div>
        </div>
      ) : null}

      <h1 className="fm-hero-h1" style={headlineBaseStyle}>
        {headline}
      </h1>

      {sub ? (
        <p className="fm-hero-sub" style={subBaseStyle}>
          {sub}
        </p>
      ) : null}

      {ctas.length > 0 ? (
        <div className="fm-hero-ctas" style={ctaRowBaseStyle}>
          {ctas.map((cta, i) => (
            <Button
              key={i}
              variant={cta.variant === 'secondary' ? 'secondary' : 'primary'}
              onClick={cta.onClick}
              style={i === 0 ? primaryCtaStyle : secondaryCtaStyle}
            >
              {cta.label}
            </Button>
          ))}
        </div>
      ) : null}

      {note ? (
        <div className="fm-hero-note" style={noteBaseStyle}>
          {note.split('·').map((part, i, arr) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>{part.trim()}</span>
              {i < arr.length - 1 ? (
                <span className="fm-hero-sep" style={sepStyle}>·</span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const responsiveCSS = `
  .fm-hero-tag-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 24px;
  }
  .fm-hero-h1 {
    font-size: clamp(26px, 5vw, 42px) !important;
  }
  .fm-hero-sub {
    font-size: 16px !important;
  }
  .fm-hero-note {
    flex-wrap: wrap;
    justify-content: center;
  }

  @media (max-width: 768px) {
    .fm-hero-h1 {
      font-size: clamp(24px, 6vw, 32px) !important;
    }
    .fm-hero-sub {
      font-size: 15px !important;
    }
    .fm-hero-ctas {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    .fm-hero-ctas button,
    .fm-hero-ctas [data-no-press] {
      width: 100% !important;
      justify-content: center !important;
    }
  }

  @media (max-width: 480px) {
    .fm-hero-h1 {
      font-size: clamp(22px, 7vw, 26px) !important;
      letter-spacing: -0.02em !important;
    }
    .fm-hero-sub {
      font-size: 14px !important;
    }
    .fm-hero-note {
      flex-direction: column !important;
      align-items: center !important;
      gap: 4px !important;
    }
    .fm-hero-sep {
      display: none !important;
    }
  }
`;

const heroShellStyle = {
  display: 'grid',
  gap: 0,
  padding: '64px 24px 56px',
  textAlign: 'center',
  borderBottom: '1px solid var(--border)',
};

const tagStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  padding: '5px 12px',
  borderRadius: 999,
  border: '1px solid var(--border-strong)',
};

const tagDotStyle = {
  width: 7,
  height: 7,
  borderRadius: '50%',
  background: '#22c55e',
  flexShrink: 0,
};

const headlineBaseStyle = {
  margin: '0 auto',
  maxWidth: 580,
  fontWeight: 'var(--font-weight-semibold)',
  lineHeight: 'var(--line-height-heading)',
  letterSpacing: '-0.025em',
  color: 'var(--type-color-page-title)',
  marginTop: 0,
  marginBottom: 16,
};

const subBaseStyle = {
  margin: '0 auto',
  maxWidth: 500,
  lineHeight: 'var(--line-height-loose)',
  color: 'var(--type-color-page-description)',
  marginBottom: 32,
};

const ctaRowBaseStyle = {
  display: 'flex',
  gap: 10,
  justifyContent: 'center',
  flexWrap: 'wrap',
  marginBottom: 20,
};

const primaryCtaStyle = {
  minWidth: 160,
  padding: '12px 24px',
  fontSize: 'var(--type-size-body-strong)',
};

const secondaryCtaStyle = {
  minWidth: 160,
  padding: '12px 24px',
  fontSize: 'var(--type-size-body-strong)',
};

const noteBaseStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  fontSize: 'var(--type-size-caption)',
  color: 'var(--text-muted)',
  flexWrap: 'wrap',
};

const sepStyle = {
  opacity: 0.4,
};
