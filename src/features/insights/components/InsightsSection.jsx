import { createTextStyle } from '../../../styles/typography';

export default function InsightsSection({ eyebrow, title, description, children }) {
  return (
    <section style={sectionStyle}>
      <div style={headerStyle}>
        {eyebrow ? <div style={eyebrowStyle}>{eyebrow}</div> : null}
        <div style={titleStyle}>{title}</div>
        {description ? <div style={descriptionStyle}>{description}</div> : null}
      </div>
      <div style={bodyStyle}>{children}</div>
    </section>
  );
}

const sectionStyle = { display: 'grid', gap: 'var(--space-3)' };
const headerStyle = { display: 'grid', gap: 6 };
const bodyStyle = { display: 'grid', gap: 'var(--space-3)' };
const eyebrowStyle = createTextStyle('eyebrow');
const titleStyle = createTextStyle('sectionTitle');
const descriptionStyle = createTextStyle('helperSoft');
