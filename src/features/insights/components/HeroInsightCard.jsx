import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';

const toneStyles = {
  'on-track': {
    background:
      'linear-gradient(180deg, color-mix(in srgb, var(--success) 6%, var(--surface-elevated)) 0%, var(--surface-elevated) 100%)',
    borderColor: 'color-mix(in srgb, var(--success) 18%, var(--border))',
    accent: 'var(--success)',
  },
  mixed: {
    background:
      'linear-gradient(180deg, color-mix(in srgb, var(--premium) 6%, var(--surface-elevated)) 0%, var(--surface-elevated) 100%)',
    borderColor: 'color-mix(in srgb, var(--premium) 18%, var(--border))',
    accent: 'var(--premium)',
  },
  'off-track': {
    background:
      'linear-gradient(180deg, color-mix(in srgb, var(--danger) 6%, var(--surface-elevated)) 0%, var(--surface-elevated) 100%)',
    borderColor: 'color-mix(in srgb, var(--danger) 18%, var(--border))',
    accent: 'var(--danger)',
  },
};

export default function HeroInsightCard({ hero, evidenceChips = [] }) {
  const tone = toneStyles[hero?.severityTone] || toneStyles.mixed;

  return (
    <Card
      variant="hero"
      style={{
        background: tone.background,
        borderColor: tone.borderColor,
        display: 'grid',
        gap: 'var(--space-4)',
      }}
    >
      <div style={heroHeaderStyle}>
        <div style={heroEyebrowStyle}>Coach view</div>
        <div
          style={{
            ...confidencePillStyle,
            color: tone.accent,
            borderColor: `color-mix(in srgb, ${tone.accent} 20%, var(--divider))`,
          }}
        >
          {hero?.confidenceLabel}
        </div>
      </div>

      <div style={heroVerdictStyle}>{hero?.verdict}</div>

      {(hero?.why || []).length ? (
        <div style={sectionStyle}>
          <div style={sectionLabelStyle}>Why this is happening</div>
          <div style={bulletListStyle}>
            {hero.why.map((item) => (
              <div key={item} style={bulletRowStyle}>
                <span style={bulletDotStyle} />
                <span style={bulletTextStyle}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div style={supportGridStyle}>
        <div style={supportCardStyle}>
          <div style={supportLabelStyle}>Why it matters</div>
          <div style={supportBodyStyle}>{hero?.impact}</div>
        </div>

        {hero?.projection ? (
          <div style={supportCardStyle}>
            <div style={supportLabelStyle}>If this continues</div>
            <div style={supportBodyStyle}>{hero?.projection}</div>
          </div>
        ) : null}
      </div>

      <div style={nextActionCardStyle}>
        <div style={supportLabelStyle}>Best next move</div>
        <div style={supportBodyStyle}>{hero?.nextAction}</div>
      </div>

      {hero?.reassurance ? (
        <div style={reassuranceStyle}>{hero.reassurance}</div>
      ) : null}

      <div style={chipRowStyle}>
        {evidenceChips.map((chip) => (
          <span key={chip} style={chipStyle}>
            {chip}
          </span>
        ))}
      </div>
    </Card>
  );
}

const heroHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
};

const heroEyebrowStyle = createTextStyle('sectionLabel');
const heroVerdictStyle = createTextStyle('sectionTitle', {
  fontSize: 'clamp(1.15rem, 2.8vw, 1.5rem)',
  fontWeight: 'var(--font-weight-semibold)',
  lineHeight: 'var(--line-height-heading)',
});

const confidencePillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 28,
  padding: '0 10px',
  borderRadius: 999,
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  ...createTextStyle('helper'),
};

const sectionStyle = {
  display: 'grid',
  gap: 8,
};

const sectionLabelStyle = createTextStyle('statLabel');

const bulletListStyle = {
  display: 'grid',
  gap: 8,
};

const bulletRowStyle = {
  display: 'grid',
  gridTemplateColumns: '10px 1fr',
  gap: 8,
  alignItems: 'start',
};

const bulletDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  background: 'var(--text-soft-ui)',
  marginTop: 7,
};

const bulletTextStyle = createTextStyle('body');

const supportGridStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
};

const supportCardStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
  minWidth: 0,
};

const nextActionCardStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
  paddingTop: 2,
  borderTop: '1px solid color-mix(in srgb, var(--divider) 72%, transparent)',
};

const supportLabelStyle = createTextStyle('statLabel');
const supportBodyStyle = createTextStyle('body');

const reassuranceStyle = {
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--surface) 86%, transparent)',
  border: '1px solid var(--divider)',
  ...createTextStyle('helper'),
};

const chipRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const chipStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 28,
  padding: '0 10px',
  borderRadius: 999,
  background: 'var(--surface)',
  border: '1px solid var(--divider)',
  ...createTextStyle('helper'),
};
