import type { ReactNode } from 'react';

import { appIcons } from '@/components/ui/appIcons';
import PublicCard from '@/components/layout/public/PublicCard';
import PublicContentMeta from '@/components/layout/public/PublicContentMeta';
import PublicDocumentShell from '@/components/layout/public/PublicDocumentShell';
import PublicPageHeader from '@/components/layout/public/PublicPageHeader';
import PublicPageShell from '@/components/layout/public/PublicPageShell';
import PublicSection from '@/components/layout/public/PublicSection';
import PublicSectionIntro from '@/components/layout/public/PublicSectionIntro';
import PublicSourceReferences from '@/components/layout/public/PublicSourceReferences';
import PrivacyScreen from '@/features/legal/PrivacyScreen';
import TermsScreen from '@/features/legal/TermsScreen';
import {
  ARTICLE_DECISION_GUIDE_SLUGS,
  ARTICLE_START_HERE_SLUGS,
  groupArticlesByPillar,
} from '@/features/public/articles/articlePillars';
import {
  articleRegistry,
  getArticleBySlug,
  getArticlePath,
} from '@/features/public/articles/articleRegistry';
import { getArticleMethodology } from '@/features/public/articles/articleMethodology';
import { publicContentStandards } from '@/features/public/contentTrust';
import ContactForm from '@/features/public/components/ContactForm';
import { growthPageContent } from '@/features/public/growthPageContent';
import { infoPages } from '@/features/public/infoPages';
import { methodologyContent } from '@/features/public/methodologyContent';
import {
  aboutCommitments,
  aboutProductPrinciples,
  roadmapStages,
} from '@/features/public/publicPageSupplementalContent';
import RouteSeo from '@/web/seo/RouteSeo';

import LandingPill from '../components/LandingPill';

type PublicRouteScreenProps = {
  path: string;
};

type PublicArticleSection = {
  heading: string;
  paragraphs?: readonly string[];
  body?: string;
  bullets?: readonly string[];
};

const landingIcons = {
  log: appIcons.actions.quickAdd,
  learn: appIcons.navigation.insights,
  quickLog: appIcons.navigation.quickLog,
  repeat: appIcons.quickLog.templates,
  meals: appIcons.navigation.templates,
  history: appIcons.navigation.history,
  adjust: appIcons.quickLog.templates,
};

export default function PublicRouteScreen({ path }: PublicRouteScreenProps) {
  const content = renderPublicRoute(path);

  return (
    <>
      <RouteSeo path={path} />
      {content}
    </>
  );
}

function renderPublicRoute(path: string): ReactNode {
  if (path === '/') return <LandingPage />;
  if (path === '/features') return <FeaturesPage />;
  if (path === '/pricing') return <PricingPage />;
  if (path === '/about') return <AboutPage />;
  if (path === '/methodology') return <MethodologyPage />;
  if (path === '/articles') return <ArticlesPage />;
  if (path.startsWith('/articles/')) return <ArticlePage slug={path.slice('/articles/'.length)} />;
  if (path === '/roadmap') return <RoadmapPage />;
  if (path === '/terms') return <TermsScreen />;
  if (path === '/privacy') return <PrivacyScreen />;

  const infoPageKey = getInfoPageKey(path);
  if (infoPageKey) return <InfoPage pageKey={infoPageKey} />;

  return (
    <PublicDocumentShell
      eyebrow="fitmacros"
      title="Page not found"
      description="This public route is not part of the current fitmacros public contract."
      sections={[{ title: 'Back to fitmacros', body: 'Return to the public home page to continue.' }]}
      footer={<PublicLink href="/">Back to home</PublicLink>}
    />
  );
}

function LandingPage() {
  const content = growthPageContent.home;

  return (
    <div className="fm-landing-page">
      <section className="fm-landing-hero fm-on-media" aria-labelledby="landing-hero-title">
        <picture className="fm-landing-hero__media" aria-hidden="true">
          <source media="(max-width: 760px)" srcSet="/brand/fitmacros-landing-hero-mobile.webp" />
          <source media="(max-width: 1080px)" srcSet="/brand/fitmacros-landing-hero-tablet.webp" />
          <img
            src="/brand/fitmacros-landing-hero-desktop.webp"
            alt=""
            className="fm-landing-hero__image"
            width="2560"
            height="1120"
            decoding="async"
          />
        </picture>
        <div className="fm-landing-hero__shade" aria-hidden="true" />
        <PublicPageShell>
          <div className="fm-landing-hero__copy">
            <LandingPill>{content.heroTag}</LandingPill>
            <h1 id="landing-hero-title" className="fm-landing-hero__title">{content.heroHeadline}</h1>
            <p className="fm-landing-hero__subtitle">{content.heroSub}</p>
            <div className="fm-landing-hero__ctas">
              <PublicLink href="/login" className="fm-landing-cta">{content.heroCtas?.[0]?.label || 'Start Free'}</PublicLink>
              <PublicLink href="/features" secondary className="fm-landing-cta">{content.heroCtas?.[1]?.label || 'Explore Features'}</PublicLink>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--values" aria-label="What fitmacros helps you do">
        <PublicPageShell>
          <div className="fm-landing-value-row">
            {content.valueStrip.map((item) => {
              const Icon = landingIcons[item.icon as keyof typeof landingIcons] || landingIcons.log;
              return (
                <article key={item.title} className="fm-landing-value-item">
                  <span className="fm-landing-value-item__icon" aria-hidden="true"><Icon size={22} strokeWidth={2.2} /></span>
                  <span className="fm-landing-value-item__copy"><h2>{item.title}</h2><p>{item.body}</p></span>
                </article>
              );
            })}
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--workflow" aria-labelledby="landing-workflow-title">
        <PublicPageShell>
          <div className="fm-landing-workflow">
            <div className="fm-landing-workflow__copy">
              <LandingPill>{content.workflow.eyebrow}</LandingPill>
              <h2 id="landing-workflow-title" className="fm-landing-section-title">{content.workflow.title}</h2>
              <p className="fm-landing-section-body">{content.workflow.body}</p>
              <div className="fm-landing-workflow-steps" aria-label="fitmacros workflow">
                {content.workflow.steps.map((step) => {
                  const Icon = landingIcons[step.icon as keyof typeof landingIcons] || landingIcons.log;
                  return (
                    <div key={step.title} className="fm-landing-workflow-step">
                      <span className="fm-landing-workflow-step__icon" aria-hidden="true"><Icon size={20} strokeWidth={2.1} /></span>
                      <span><strong>{step.title}</strong><span>{step.body}</span></span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="fm-landing-workflow__visual" aria-hidden="true">
              <img src="/brand/fitmacros-landing-workflow.webp" alt="" className="fm-landing-workflow__image" width="1448" height="1086" loading="lazy" decoding="async" />
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--premium fm-on-media" aria-labelledby="landing-premium-title">
        <PublicPageShell>
          <div className="fm-landing-premium">
            <div className="fm-landing-premium__copy">
              <LandingPill>{content.premium.eyebrow}</LandingPill>
              <h2 id="landing-premium-title" className="fm-landing-premium__title">{content.premium.title}</h2>
              <p>{content.premium.body}</p>
              <PublicLink href="/pricing" secondary className="fm-landing-section-action fm-landing-premium__cta">{content.premium.cta}</PublicLink>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-final" aria-labelledby="landing-final-title">
        <PublicPageShell>
          <div className="fm-landing-final__inner">
            <div><h2 id="landing-final-title">{content.finalCta.title}</h2><p>{content.finalCta.body}</p></div>
            <PublicLink href="/login" className="fm-landing-section-action">{content.finalCta.cta}</PublicLink>
          </div>
        </PublicPageShell>
      </section>
    </div>
  );
}

function FeaturesPage() {
  const content = growthPageContent.features;
  return (
    <div>
      <PublicPageHeader eyebrow="Features" title={content.headline} description={content.subhead} />
      <PublicSection divider>
        <PublicSectionIntro eyebrow="Core workflow" title="The parts that make daily tracking repeatable." description="Each feature exists to reduce friction around the same loop: log faster, understand your day, reuse what repeats, and review patterns over time." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--feature">
          {content.deepDives.map((item) => (
            <PublicCard key={item.num} variant="default" eyebrow={`${item.num} · ${item.eyebrow}`} title={item.title} body={item.body} bullets={item.bullets}>
              {item.tag ? <span className="fm-public-card-tag">{item.tag}</span> : null}
            </PublicCard>
          ))}
        </div>
      </PublicSection>
      <PublicSection divider density="tight">
        <PublicSectionIntro eyebrow="Learn the reasoning" title="Use the data, not just the dashboard." description="These public guides explain how fitmacros separates a target problem from an execution problem, handles incomplete logs, and reads weight evidence without turning one noisy day into a plan change." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-trust-links">
          {(content.learningGuides || []).map((guide) => <a key={guide.slug} href={getArticlePath(guide.slug)} className="fm-public-inline-link">{guide.label} →</a>)}
        </div>
      </PublicSection>
      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Free vs Premium" title="Start with the real core product. Upgrade for depth." description="Free covers the baseline workflow. Premium adds longer ranges, automation, deeper insight, planning, and an ad-free experience." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--two">
          <PublicCard variant="default" eyebrow="Free" title="Core tracking" bullets={content.freeFeatures} />
          <PublicCard variant="default" eyebrow="Premium" title="Deeper tools" bullets={content.premiumFeatures} />
        </div>
      </PublicSection>
      <CtaBand title="See the workflow in context." description="Pricing and features should feel like one clear public system: free to start, premium when the deeper tools matter." primaryHref="/login" primaryLabel="Start Free" secondaryHref="/pricing" secondaryLabel="See Pricing" />
    </div>
  );
}

function PricingPage() {
  const content = growthPageContent.pricing;
  return (
    <div>
      <PublicPageHeader eyebrow="Pricing" title={content.headline} description={content.subhead} />
      <PublicSection divider>
        <div className="fm-pricing-grid">
          <PricingPlanCard plan={content.freePlan} premium={false} />
          <PricingPlanCard plan={content.premiumPlan} premium />
        </div>
      </PublicSection>
      <PublicSection divider tone="soft" density="tight">
        <PublicSectionIntro eyebrow="FAQ" title="Common questions" description="Clear answers before you decide whether Free or Premium fits how you want to track." />
        <div className="fm-pricing-section-spacer" />
        <div className="fm-pricing-faq-grid">
          {content.faq.map((item) => <article key={item.q} className="fm-pricing-faq-card"><h3 className="fm-pricing-faq-card__title">{item.q}</h3><p className="fm-pricing-body">{item.a}</p></article>)}
        </div>
      </PublicSection>
      <CtaBand title="Start with the real free product" description="Use the core tracker for free, then upgrade only when deeper ranges, automation, and planning tools are worth it for you." primaryHref="/login" primaryLabel="Start Free" secondaryHref="/features" secondaryLabel="See Features" />
    </div>
  );
}

function PricingPlanCard({ plan, premium }: { plan: any; premium: boolean }) {
  const features = (plan.features || plan.bullets || []).map((item: any) => typeof item === 'string' ? { text: item, included: true } : item);
  return (
    <article className={premium ? 'fm-pricing-plan fm-pricing-plan--premium' : 'fm-pricing-plan'}>
      <div className="fm-pricing-plan__header">
        <div className={premium ? 'fm-pricing-title-row fm-pricing-title-row--premium' : 'fm-pricing-title-row'}>{plan.badge}</div>
        {premium ? (
          <div className="fm-pricing-price-pair" aria-label="Premium monthly and annual prices">
            <PriceBox title="Monthly" value={plan.price} suffix="/mo" label={plan.monthlyLabel} />
            <PriceBox title="Annual" value={plan.annualPrice} suffix="/yr" label={plan.annualLabel} premium />
          </div>
        ) : (
          <div className="fm-pricing-price-pair fm-pricing-price-pair--free" aria-label="Free plan price"><PriceBox title="Free" value={plan.price} label="Always available" /></div>
        )}
      </div>
      <div className="fm-pricing-plan__copy"><h2 className="fm-pricing-plan__title">{plan.headline}</h2><p className="fm-pricing-body">{plan.body}</p></div>
      <div className="fm-pricing-included-label">Included:</div>
      <ul className="fm-pricing-list">
        {features.map((feature: any) => <li key={feature.text} className={feature.included === false ? 'fm-pricing-list__item fm-pricing-list__item--muted' : 'fm-pricing-list__item'}><span aria-hidden="true">{feature.included === false ? '–' : '✓'}</span><span>{feature.text}</span></li>)}
      </ul>
      <div className="fm-pricing-plan__actions"><PublicLink href="/login" secondary={!premium}>{plan.cta}</PublicLink></div>
      <p className="fm-pricing-note">{plan.note}</p>
    </article>
  );
}

function PriceBox({ title, value, suffix = '', label, premium = false }: { title: string; value: string; suffix?: string; label?: string; premium?: boolean }) {
  return <div className={premium ? 'fm-pricing-price-option fm-pricing-price-option--annual' : 'fm-pricing-price-option'}><span className="fm-pricing-price-option__label">{title}</span><span className="fm-pricing-price">{value}{suffix ? <span className="fm-pricing-price__suffix">{suffix}</span> : null}</span><span className={premium ? 'fm-pricing-price-option__value fm-pricing-price-option__value--annual' : 'fm-pricing-price-option__value'}>{label}</span></div>;
}

function AboutPage() {
  return (
    <div>
      <PublicPageHeader eyebrow="About" title="Built for the daily macro workflow." description="fitmacros is made for people who want tracking to feel clear, fast, and repeatable — not noisy, bloated, or built around keeping you in the app longer." />
      <PublicSection divider><div className="fm-public-page-split"><PublicSectionIntro eyebrow="Why it exists" title="The job is simple: make serious tracking easier to repeat." /><div className="fm-public-copy-stack"><p className="fm-public-body">Most nutrition apps try to become everything at once: giant databases, coaching prompts, content feeds, recipes, challenges, and upsells. That can make daily tracking feel heavier than it needs to be.</p><p className="fm-public-body">fitmacros takes the narrower route. The product is focused on logging, targets, repeat meals, history, and useful interpretation of your own numbers.</p></div></div></PublicSection>
      <PublicSection divider tone="soft"><PublicSectionIntro eyebrow="Product principles" title="What the baseline experience is built around." /><div className="fm-public-section-spacer" /><div className="fm-public-card-grid fm-public-card-grid--three">{aboutProductPrinciples.map((item) => <PublicCard key={item.title} variant="default" eyebrow={item.eyebrow} title={item.title} body={item.body} />)}</div></PublicSection>
      <PublicSection divider><div className="fm-public-page-split"><PublicSectionIntro eyebrow="How it should feel" title="Fast enough for normal days. Clear enough for serious goals." /><div className="fm-public-copy-stack"><p className="fm-public-body">A good macro tracker should make your day easier to understand in seconds: what you ate, what remains, where you are drifting, and what patterns keep repeating.</p><p className="fm-public-body">That is the standard for future pages too. About, Features, and Pricing should reuse the same calm public system already approved through Landing and Sign In.</p><a href="/roadmap" className="fm-public-inline-link">See the roadmap →</a></div></div></PublicSection>
      <PublicSection divider tone="soft"><PublicSectionIntro eyebrow="Commitments" title="A focused product should be clear about what it will not become." /><div className="fm-public-section-spacer" /><div className="fm-public-card-grid fm-public-card-grid--two">{aboutCommitments.map((item) => <PublicCard key={item.title} variant="default" title={item.title} body={item.body} />)}</div></PublicSection>
      <PublicSection divider><PublicSectionIntro eyebrow="Content standards" title="Public guidance should show where it comes from and where it stops." /><div className="fm-public-section-spacer" /><div className="fm-public-card-grid fm-public-card-grid--two">{publicContentStandards.map((item) => <PublicCard key={item.title} variant="default" title={item.title} body={item.body} />)}</div><div className="fm-public-trust-links"><a href="/methodology" className="fm-public-inline-link">Read the methodology →</a><a href="/articles" className="fm-public-inline-link">Browse public guides →</a></div></PublicSection>
      <CtaBand title="Try the core workflow first." description="The free plan is the real starting point. Upgrade only when Premium earns its place in how you track." primaryHref="/login" primaryLabel="Start Free" />
    </div>
  );
}

function MethodologyPage() {
  const relatedArticles = methodologyContent.relatedArticleSlugs.map((slug) => getArticleBySlug(slug)).filter(Boolean);
  return (
    <div>
      <PublicPageHeader eyebrow={methodologyContent.eyebrow} title={methodologyContent.title} description={methodologyContent.description} />
      <PublicSection divider density="tight"><div className="fm-public-methodology">
        <div className="fm-public-copy-stack">{methodologyContent.introduction.map((paragraph) => <p key={paragraph} className="fm-public-body">{paragraph}</p>)}</div>
        <PublicContentMeta publisher={methodologyContent.publisher} publishedAt={methodologyContent.publishedAt} updatedAt={methodologyContent.updatedAt} disclaimer={methodologyContent.disclaimer} />
        <div className="fm-public-methodology__sections">{methodologyContent.sections.map((section) => <section key={section.heading} className="fm-public-methodology__section"><h2 className="fm-public-methodology__heading">{section.heading}</h2><div className="fm-public-copy-stack">{section.paragraphs.map((paragraph) => <p key={paragraph} className="fm-public-body">{paragraph}</p>)}</div></section>)}</div>
        <PublicSourceReferences references={methodologyContent.sourceReferences} note="These references support the evidence background described above. fitmacros product guardrails remain product methodology and are not presented as clinical thresholds." headingId="methodology-sources" />
        <section className="fm-public-methodology__links" aria-labelledby="methodology-applied-guides"><h2 id="methodology-applied-guides" className="fm-public-methodology__heading">See the methodology applied</h2><ul className="fm-public-related-reading__list">{relatedArticles.map((article) => <li key={article!.slug}><a href={getArticlePath(article!.slug)} className="fm-public-related-reading__link">{article!.title}</a></li>)}</ul></section>
        <section className="fm-public-methodology__links" aria-labelledby="methodology-next-reading"><h2 id="methodology-next-reading" className="fm-public-methodology__heading">Continue with the public knowledge layer</h2><div className="fm-public-methodology__link-row"><a href="/articles" className="fm-public-inline-link">Browse practical guides →</a><a href="/about" className="fm-public-inline-link">Read the fitmacros content standards →</a></div></section>
      </div></PublicSection>
    </div>
  );
}

function ArticlesPage() {
  const startHereArticles = ARTICLE_START_HERE_SLUGS.map((slug) => getArticleBySlug(slug)).filter(Boolean);
  const decisionGuideArticles = ARTICLE_DECISION_GUIDE_SLUGS.map((slug) => getArticleBySlug(slug)).filter(Boolean);
  const pillarGroups = groupArticlesByPillar(articleRegistry);
  return (
    <div>
      <PublicPageHeader eyebrow="Articles" title="Practical guides for serious macro trackers" description="Learn the fundamentals first, then use decision guides and topic pillars to understand targets, execution, meals, and longer-term trends without overreacting to noisy data." />
      <PublicSection divider density="tight"><div className="fm-articles-trust"><p className="fm-public-body">Guides are published by fitmacros, carry real update dates and references, and separate evidence-backed nutrition concepts from fitmacros-specific product methodology.</p><div className="fm-public-trust-links"><a href="/methodology" className="fm-public-inline-link">How fitmacros interprets tracking data →</a><a href="/about" className="fm-public-inline-link">Content standards and publisher information →</a></div></div><div className="fm-articles-paths" aria-label="Recommended reading paths"><ReadingPath title="Start here" description="New to macro tracking? Read these in order to understand your starting targets, protein, repeatable meals, and the habits that make tracking sustainable." articles={startHereArticles as any[]} /><ReadingPath title="Decision guides" description="Already tracking? Use these when you are deciding whether the plan is wrong, whether the data is noisy, or whether a target change is actually justified." articles={decisionGuideArticles as any[]} /></div></PublicSection>
      {pillarGroups.map((pillar, index) => <PublicSection key={pillar.key} divider={index < pillarGroups.length - 1} density="tight"><section className="fm-articles-pillar" aria-labelledby={`articles-pillar-${pillar.key}`}><div className="fm-articles-pillar__header"><h2 id={`articles-pillar-${pillar.key}`} className="fm-articles-pillar__title">{pillar.title}</h2><p className="fm-public-body fm-articles-pillar__description">{pillar.description}</p></div><div className="fm-articles-grid">{pillar.articles.map((article) => <ArticleCard key={article.slug} article={article} />)}</div></section></PublicSection>)}
    </div>
  );
}

function ReadingPath({ title, description, articles }: { title: string; description: string; articles: any[] }) {
  const id = `articles-path-${title.toLowerCase().replace(/\s+/g, '-')}`;
  return <section className="fm-articles-path" aria-labelledby={id}><h2 id={id} className="fm-articles-path__title">{title}</h2><p className="fm-public-body fm-articles-path__description">{description}</p><ol className="fm-articles-path__list">{articles.map((article) => <li key={article.slug} className="fm-articles-path__item"><a href={getArticlePath(article.slug)} className="fm-public-inline-link">{article.title}</a></li>)}</ol></section>;
}

function ArticleCard({ article }: { article: any }) {
  return <a className="fm-articles-card" href={getArticlePath(article.slug)}><div className="fm-articles-card__meta"><span className="fm-articles-card__eyebrow">{article.category}</span><span className="fm-articles-card__time">{article.readTime}</span></div><h3 className="fm-articles-card__title">{article.title}</h3><p className="fm-articles-card__body">{article.excerpt}</p><span className="fm-articles-card__link">Read article →</span></a>;
}

function ArticlePage({ slug }: { slug: string }) {
  const article = getArticleBySlug(slug);
  if (!article) return <PublicDocumentShell eyebrow="Articles" title="Article not found" description="The article you're looking for doesn't exist or may have been moved." sections={[{ title: 'Back to articles', body: 'Return to the articles hub to continue reading practical guides for fitmacros users.' }]} footer={<PublicLink href="/articles" secondary>← Back to articles</PublicLink>} />;

  const methodology = getArticleMethodology(article.methodologyKey);
  const relatedArticles = (article.relatedSlugs || []).map((relatedSlug) => getArticleBySlug(relatedSlug)).filter(Boolean);
  return (
    <div>
      <PublicPageHeader eyebrow={article.category} title={article.title} description={article.excerpt} utility={<span className="fm-public-article__read-time">{article.readTime}</span>} />
      <PublicSection divider density="tight"><article className="fm-public-article">
        <div className="fm-public-article__intro"><p className="fm-public-article__lead">{article.excerpt}</p>{(article.introduction || []).map((paragraph) => <p key={paragraph} className="fm-public-article__body">{paragraph}</p>)}</div>
        <PublicContentMeta publisher="fitmacros" publishedAt={article.publishedAt} updatedAt={article.updatedAt} disclaimer={methodology.disclaimer} methodologyHref={methodology.href} methodologyLabel={methodology.label} />
        <section className="fm-public-article__coverage"><div className="fm-public-article__coverage-eyebrow">In this article</div><ul className="fm-public-article__coverage-list">{article.sections.map((section) => <li key={section.heading} className="fm-public-article__coverage-item">{section.heading}</li>)}</ul></section>
        <div className="fm-public-article__content">{(article.sections as PublicArticleSection[]).map((section) => <section key={section.heading} className="fm-public-article__section"><h2 className="fm-public-article__heading">{section.heading}</h2><div className="fm-public-article__paragraphs">{(section.paragraphs || (section.body ? [section.body] : [])).map((paragraph) => <p key={paragraph} className="fm-public-article__body">{paragraph}</p>)}</div>{Array.isArray(section.bullets) && section.bullets.length ? <ul className="fm-public-article__list">{section.bullets.map((bullet) => <li key={bullet} className="fm-public-article__list-item">{bullet}</li>)}</ul> : null}</section>)}</div>
        {(article.conclusion || []).length ? <div className="fm-public-article__conclusion">{article.conclusion.map((paragraph) => <p key={paragraph} className="fm-public-article__body">{paragraph}</p>)}</div> : null}
        <PublicSourceReferences references={article.sourceReferences} note={methodology.sourceNote} headingId={`sources-${article.slug}`} />
        {relatedArticles.length ? <section className="fm-public-related-reading" aria-labelledby={`related-${article.slug}`}><h2 id={`related-${article.slug}`} className="fm-public-article__heading">Related reading</h2><ul className="fm-public-related-reading__list">{relatedArticles.map((related) => <li key={related!.slug}><a className="fm-public-related-reading__link" href={getArticlePath(related!.slug)}>{related!.title}</a></li>)}</ul></section> : null}
      </article></PublicSection>
      <PublicSection density="tight"><PublicLink href="/articles" secondary>← Back to articles</PublicLink></PublicSection>
    </div>
  );
}

function RoadmapPage() {
  return (
    <div>
      <PublicPageHeader eyebrow="Roadmap" title="What fitmacros is building" description="The roadmap should reinforce what the product is, not contradict it. Focus on faster logging, stronger repeatability, and smarter interpretation of your own data." />
      {roadmapStages.map(({ label, items, description }, index) => <PublicSection key={label} divider density="tight" tone={index % 2 ? 'soft' : 'default'}><PublicSectionIntro eyebrow="Roadmap stage" title={label} description={description} /><div className="fm-roadmap-section-spacer" /><div className="fm-roadmap-grid">{items.map((item, itemIndex) => <article key={item} className="fm-roadmap-card"><div className="fm-roadmap-card__number">{String(itemIndex + 1).padStart(2, '0')}</div><p className="fm-roadmap-card__body">{item}</p></article>)}</div></PublicSection>)}
      <CtaBand title="Have a feature idea with a real workflow case behind it?" description="Feedback works best from inside fitmacros where it stays tied to the right account and workflow." primaryHref="/login" primaryLabel="Open fitmacros" />
    </div>
  );
}

function InfoPage({ pageKey }: { pageKey: keyof typeof infoPages }) {
  const page = infoPages[pageKey];
  const supportLinks = pageKey === 'support' ? [
    { title: 'FAQ', body: 'Quick answers about free, premium, templates, onboarding, and product basics.', href: '/faq' },
    { title: 'Troubleshooting', body: 'Step-by-step recovery for sign-in, stale billing state, and session issues.', href: '/troubleshooting' },
    { title: 'Status', body: 'Current service health and incident communication.', href: '/status' },
    { title: 'Contact', body: 'Billing, account, business, and company inquiries.', href: '/contact' },
  ] : [];

  if (pageKey === 'contact') {
    return <ContactForm />;
  }

  return (
    <div>
      <PublicDocumentShell eyebrow={page.eyebrow} title={page.title} description={page.description} sections={page.sections || []} />
      {supportLinks.length ? <PublicSection divider density="tight"><PublicSectionIntro eyebrow="Help paths" title="Use the fastest route" description="Support works best when the page matches the job. Start with the path that best fits what you need." /><div className="fm-info-hub-grid">{supportLinks.map((item) => <a key={item.href} href={item.href} className="fm-articles-card"><h3 className="fm-articles-card__title">{item.title}</h3><p className="fm-articles-card__body">{item.body}</p><span className="fm-articles-card__link">Open {item.title} →</span></a>)}</div></PublicSection> : null}
    </div>
  );
}

function CtaBand({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }: { title: string; description: string; primaryHref: string; primaryLabel: string; secondaryHref?: string; secondaryLabel?: string }) {
  return <PublicSection divider density="tight" tone="soft"><div className="fm-public-cta-band"><div className="fm-public-cta-band__copy"><h2 className="fm-public-cta-band__title">{title}</h2><p className="fm-public-cta-band__description">{description}</p></div><div className="fm-phase1g-cta-actions">{secondaryHref && secondaryLabel ? <PublicLink href={secondaryHref} secondary>{secondaryLabel}</PublicLink> : null}<PublicLink href={primaryHref}>{primaryLabel}</PublicLink></div></div></PublicSection>;
}

function PublicLink({ href, children, secondary = false, className = '' }: { href: string; children: ReactNode; secondary?: boolean; className?: string }) {
  return <a href={href} className={['fm-phase1g-button', secondary ? 'fm-phase1g-button--secondary' : 'fm-phase1g-button--primary', className].filter(Boolean).join(' ')}>{children}</a>;
}

function getInfoPageKey(path: string): keyof typeof infoPages | null {
  const map: Record<string, keyof typeof infoPages> = {
    '/contact': 'contact',
    '/support': 'support',
    '/careers': 'careers',
    '/faq': 'faq',
    '/troubleshooting': 'troubleshooting',
    '/delete-account': 'deleteAccount',
    '/status': 'status',
    '/cookies': 'cookies',
  };
  return map[path] || null;
}
