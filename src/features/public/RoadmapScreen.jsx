import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

const shipped = [
  'Daily macro dashboard with calories, protein, carbs, and fat visible by day',
  'Saved meals and templates for repeat logging',
  'History and consistency review',
  'Projection simulator for phase modelling',
  'Smart insights built from your own logging pattern',
  'Google sign-in and public help surfaces',
  'Public article hub with practical macro-tracking guides',
];
const building = [
  'iOS app with the same core logging philosophy as web',
  'Android app developed in parallel with iOS',
  'Smarter auto-log improvements for repeat meals',
  'Expanded public education library and richer guidance pages',
];
const planned = [
  'Broader food-entry support and faster logging conveniences',
  'Health and wearable integrations where they clearly improve usefulness',
  'Data export and portability for long-term trust',
  'Thoughtful quality-of-life improvements before broad surface expansion',
];
const notPlanned = [
  'Aggressive gamification layers, streaks, or anxiety-inducing engagement mechanics',
  'Recipe-content platform behavior that distracts from logging',
  'Fake AI coaching that pretends to replace clinical advice',
  'Feature expansion for vanity rather than daily usefulness',
];

export default function RoadmapScreen({ onNavigate = null }) {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'roadmap', pathname: '/roadmap' });
  }, []);

  return (
    <div>
      <style>{css}</style>
      <PublicPageHeader eyebrow="Roadmap" title="What fitmacros is building" description="The roadmap should reinforce what the product is, not contradict it. Focus on faster logging, stronger repeatability, and smarter interpretation of your own data." />

      {[['Shipped now', shipped], ['In active development', building], ['Planned next', planned], ['Not planned', notPlanned]].map(([label, items], index) => (
        <PublicSection key={label} divider density="tight" tone={index % 2 ? 'soft' : 'default'}>
          <PublicSectionIntro eyebrow="Roadmap stage" title={label} description={stageDescriptions[label]} />
          <div style={{ height: 24 }} />
          <div className="fm-road-grid" style={gridStyle}>
            {items.map((item, itemIndex) => (
              <article key={item} style={cardStyle}>
                <div style={numberStyle}>{String(itemIndex + 1).padStart(2, '0')}</div>
                <p style={bodyStyle}>{item}</p>
              </article>
            ))}
          </div>
        </PublicSection>
      ))}

      <PublicCtaBand title="Have a feature idea with a real workflow case behind it?" description="Feedback is most useful when it explains the repeated problem, the current workaround, and why it matters in day-to-day tracking." primaryLabel="Send feedback" onPrimary={() => onNavigate?.('/feedback')} />
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-road-grid { grid-template-columns: 1fr !important; }
  }
`;

const stageDescriptions = {
  'Shipped now': 'Live today and already part of the product people can use.',
  'In active development': 'Important next steps that extend the same product philosophy rather than changing it.',
  'Planned next': 'Likely future work, but not promises tied to arbitrary dates.',
  'Not planned': 'Requests that do not fit the long-term direction of a calmer, more deliberate tracking product.',
};
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const cardStyle = { display: 'grid', gridTemplateColumns: '56px minmax(0,1fr)', gap: 16, padding: '20px 22px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberStyle = { width: 38, height: 38, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
