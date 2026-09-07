import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';
import { roadmapStages } from './publicPageSupplementalContent';

export default function RoadmapScreen({ onNavigate = null }) {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'roadmap', pathname: '/roadmap' });
  }, []);

  return (
    <div>
      <PublicPageHeader eyebrow="Roadmap" title="What fitmacros is building" description="The roadmap should reinforce what the product is, not contradict it. Focus on faster logging, stronger repeatability, and smarter interpretation of your own data." />

      {roadmapStages.map(({ label, items, description }, index) => (
        <PublicSection key={label} divider density="tight" tone={index % 2 ? 'soft' : 'default'}>
          <PublicSectionIntro eyebrow="Roadmap stage" title={label} description={description} />
          <div className="fm-roadmap-section-spacer" />
          <div className="fm-roadmap-grid">
            {items.map((item, itemIndex) => (
              <article key={item} className="fm-roadmap-card">
                <div className="fm-roadmap-card__number">{String(itemIndex + 1).padStart(2, '0')}</div>
                <p className="fm-roadmap-card__body">{item}</p>
              </article>
            ))}
          </div>
        </PublicSection>
      ))}

      <PublicCtaBand title="Have a feature idea with a real workflow case behind it?" description="Feedback works best from inside fitmacros where it stays tied to the right account and workflow." primaryLabel="Open fitmacros" onPrimary={() => onNavigate?.('/login')} />
    </div>
  );
}
