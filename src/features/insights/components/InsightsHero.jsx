import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';

export default function InsightsHero({ hero }) {
  if (!hero) {
    return null;
  }

  return (
    <Card variant="hero" style={heroCardStyle}>
      <div style={heroHeaderStyle}>
        <div style={createTextStyle('eyebrow', { color: 'var(--text-muted-ui)' })}>{hero.title}</div>
        <div style={confidencePillStyle}>{hero.confidence}</div>
      </div>

      <div style={createTextStyle('sectionTitle', heroStatementStyle)}>{hero.statement}</div>
      <div style={createTextStyle('body', heroContextStyle)}>{hero.context}</div>

      <div style={heroActionWrapStyle}>
        <div style={createTextStyle('helper', { color: 'var(--text-soft-ui)' })}>Best next move</div>
        <div style={createTextStyle('bodyStrong', heroActionStyle)}>{hero.action}</div>
      </div>
    </Card>
  );
}

const heroCardStyle = {
  display: 'grid',
  gap: 12,
  padding: 16,
};

const heroHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const confidencePillStyle = {
  ...createTextStyle('helper', { color: 'var(--text-primary)' }),
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 24,
  padding: '0 10px',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--accent) 12%, var(--surface-elevated))',
  border: '1px solid color-mix(in srgb, var(--accent) 20%, var(--border))',
};

const heroStatementStyle = {
  fontSize: 'clamp(1.05rem, 2.4vw, 1.25rem)',
  lineHeight: 1.2,
};

const heroContextStyle = {
  color: 'var(--text-secondary)',
};

const heroActionWrapStyle = {
  display: 'grid',
  gap: 4,
  paddingTop: 4,
  borderTop: '1px solid var(--divider)',
};

const heroActionStyle = {
  fontSize: '0.95rem',
};
