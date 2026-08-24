import PublicContentMeta from './components/layout/PublicContentMeta';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSourceReferences from './components/layout/PublicSourceReferences';
import { methodologyContent } from './methodologyContent';
import { handlePublicNavigationEvent } from './publicNavigation';

export default function MethodologyScreen({ onNavigateToArticles = null, onNavigateToAbout = null }) {
  function goToArticles(event) {
    handlePublicNavigationEvent(event, '/articles', onNavigateToArticles);
  }

  function goToAbout(event) {
    handlePublicNavigationEvent(event, '/about', onNavigateToAbout);
  }

  return (
    <div>
      <PublicPageHeader
        eyebrow={methodologyContent.eyebrow}
        title={methodologyContent.title}
        description={methodologyContent.description}
      />

      <PublicSection divider density="tight">
        <div className="fm-public-methodology">
          <div className="fm-public-copy-stack">
            {methodologyContent.introduction.map((paragraph) => (
              <p key={paragraph} className="fm-public-body">{paragraph}</p>
            ))}
          </div>

          <PublicContentMeta
            publisher={methodologyContent.publisher}
            publishedAt={methodologyContent.publishedAt}
            updatedAt={methodologyContent.updatedAt}
            disclaimer={methodologyContent.disclaimer}
          />

          <div className="fm-public-methodology__sections">
            {methodologyContent.sections.map((section) => (
              <section key={section.heading} className="fm-public-methodology__section">
                <h2 className="fm-public-methodology__heading">{section.heading}</h2>
                <div className="fm-public-copy-stack">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="fm-public-body">{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <PublicSourceReferences
            references={methodologyContent.sourceReferences}
            note="These references support the evidence background described above. fitmacros product guardrails remain product methodology and are not presented as clinical thresholds."
            headingId="methodology-sources"
          />

          <section className="fm-public-methodology__links" aria-labelledby="methodology-next-reading">
            <h2 id="methodology-next-reading" className="fm-public-methodology__heading">Continue with the public knowledge layer</h2>
            <div className="fm-public-methodology__link-row">
              <a href="/articles" onClick={goToArticles} className="fm-public-inline-link">Browse practical guides →</a>
              <a href="/about" onClick={goToAbout} className="fm-public-inline-link">Read the fitmacros content standards →</a>
            </div>
          </section>
        </div>
      </PublicSection>
    </div>
  );
}
