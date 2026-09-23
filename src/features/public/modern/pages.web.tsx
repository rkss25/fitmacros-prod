import {
  ArrowRight,
  ArrowUpRight,
  Check,
  BookOpen,
  CalendarDays,
  SlidersHorizontal,
  ShieldCheck,
  HelpCircle,
  LifeBuoy,
  Mail,
  LockKeyhole,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./primitives.web";
import ContactForm from "../components/ContactForm";
import {
  ProductPreview,
  LoggingDemo,
  ArticleFilter,
  SearchableHelp,
  CookiePreferences,
  PrintButton,
  LOGIN,
} from "./interactions.web";
import { articleRegistry as articlesData } from "../articles/articleRegistry";
import { articlePillars } from "../articles/articlePillars";
import { infoPages as infoData } from "../infoPages";
import { methodologyContent as methodology } from "../methodologyContent";
import terms from "./terms.json";
import privacy from "./privacy.json";
import { roadmapStages as roadmap } from "../publicPageSupplementalContent";
const articles: any[] = articlesData;
const info: any = infoData;
const pillars = [...articlePillars];
export function FoodImage({
  name = "bowl",
  className = "",
  priority = false,
  alt,
}: {
  name?: string;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  return (
    <img
      className={className}
      src={`/images/public-modern/${name}-1024.webp`}
      srcSet={`/images/public-modern/${name}-640.webp 640w, /images/public-modern/${name}-1024.webp 1024w, /images/public-modern/${name}-1536.webp 1536w`}
      sizes="(max-width: 760px) 100vw, 50vw"
      width="1536"
      height="1024"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      alt={
        alt ||
        (name === "bowl"
          ? "Grilled chicken, rice, avocado and fresh vegetables in a ceramic bowl"
          : "Greek yogurt with berries and oats, ready for breakfast")
      }
    />
  );
}
export function CTA({
  title = "Make room for a clearer routine.",
  body = "Log your meals. Know your numbers. Get on with your day.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="cta-band">
      <div className="container cta-inner">
        <div>
          <span className="eyebrow">YOUR NEXT SMALL STEP</span>
          <h2>{title}</h2>
          <p>{body}</p>
        </div>
        <a className="btn lime" href={LOGIN}>
          Start tracking free <ArrowUpRight size={20} />
        </a>
      </div>
    </section>
  );
}
export function Footer() {
  const groups = [
    {
      title: "Product",
      links: [
        ["Features", "/features"],
        ["Pricing", "/pricing"],
        ["Methodology", "/methodology"],
        ["Roadmap", "/roadmap"],
      ],
    },
    {
      title: "Explore",
      links: [
        ["Articles", "/articles"],
        ["About", "/about"],
        ["Careers", "/careers"],
        ["Contact", "/contact"],
      ],
    },
    {
      title: "Here to help",
      links: [
        ["Support center", "/support"],
        ["FAQ", "/faq"],
        ["Troubleshooting", "/troubleshooting"],
        ["Service status", "/status"],
      ],
    },
    {
      title: "Your trust",
      links: [
        ["Privacy", "/privacy"],
        ["Terms", "/terms"],
        ["Cookies", "/cookies"],
        ["Delete account", "/delete-account"],
      ],
    },
  ];
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <a className="wordmark" href="/">
              fitmacros.
            </a>
            <p>
              A clearer way to track
              <br />
              the food that fits your life.
            </p>
          </div>
          {groups.map((g) => (
            <nav aria-label={g.title} key={g.title}>
              <h3>{g.title}</h3>
              {g.links.map(([t, u]) => (
                <a href={u} key={u}>
                  {t}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} fitmacros</span>
          <span>Product previews use sample data</span>
          <a href="#main">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="page-intro container">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </section>
  );
}
export function Home() {
  const prep = articles.find((a) => a.slug.startsWith("meal-prep"));
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">CALORIE & MACRO TRACKING</span>
          <h1>
            A little clarity.
            <br />
            <em>Every day.</em>
          </h1>
          <p>
            Know what’s on your plate. See where your day stands. Make tracking
            a routine that fits your life.
          </p>
          <div className="actions">
            <a className="btn lime" href={LOGIN}>
              Start tracking free <ArrowUpRight size={19} />
            </a>
            <a className="hero-link" href="#product">
              Meet fitmacros <ArrowRight size={18} />
            </a>
          </div>
          <span className="hero-note">
            Calories. Protein. Carbs. Fat. All in one place.
          </span>
        </div>
        <div className="hero-photo">
          <FoodImage priority />
          <div className="photo-caption">
            <span>GOOD FOOD. CLEARER NUMBERS.</span>
            <b>
              Your meals,
              <br />
              with a little more perspective.
            </b>
          </div>
        </div>
      </section>
      <section
        className="product-story container"
        id="product"
        data-story="product"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">LESS GUESSWORK. MORE LIVING.</span>
            <h2>
              Your day,
              <br />
              <em>made clearer.</em>
            </h2>
          </div>
          <p>
            From your first meal to your last, keep calories and macros in view.
            Explore a few ways fitmacros helps the everyday add up.
          </p>
        </div>
        <ProductPreview />
        <div className="product-footnotes">
          <span>
            <Check size={17} /> Daily calories & macros
          </span>
          <span>
            <Check size={17} /> Reusable meals
          </span>
          <span>
            <Check size={17} /> Context over time
          </span>
        </div>
      </section>
      <section className="routine-band" data-story="routine">
        <div className="container routine-grid">
          <div className="routine-photo">
            <FoodImage name="breakfast" />
            <span className="image-stamp">
              YOUR EVERYDAY
              <br />
              FAVOURITES.
            </span>
          </div>
          <div className="routine-copy">
            <span className="eyebrow">A ROUTINE, NOT A SECOND JOB</span>
            <h2>
              Eat. Log.
              <br />
              <em>Live your life.</em>
            </h2>
            <p>
              Your usual breakfast. That lunch you make on repeat. Save the
              meals you know, adjust what changes, and spend less time entering
              the same numbers.
            </p>
            <a className="inline-link" href="/features">
              Find your flow <ArrowUpRight size={20} />
            </a>
            <div className="routine-steps">
              <div>
                <span>01</span>
                <p>
                  <b>Build it once.</b> Save a familiar meal.
                </p>
              </div>
              <div>
                <span>02</span>
                <p>
                  <b>Make it yours.</b> Adjust the portion.
                </p>
              </div>
              <div>
                <span>03</span>
                <p>
                  <b>Carry on.</b> Your daily totals update.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container demo-section">
        <div className="demo-copy">
          <span className="eyebrow">TAKE IT FOR A LITTLE SPIN</span>
          <h2>
            A few taps.
            <br />
            One less thing
            <br /> <em>to think about.</em>
          </h2>
          <p>
            Try a saved meal, choose your serving, and see a simulated log. No
            account needed for this demonstration.
          </p>
          <span className="note-line">
            Sample food values. Nothing is sent or saved.
          </span>
        </div>
        <LoggingDemo />
      </section>
      <section className="perspective-band" data-story="perspective">
        <div className="container perspective-grid">
          <div>
            <span className="eyebrow">ZOOM OUT A LITTLE</span>
            <h2>
              A day is a snapshot.
              <br />
              <em>You’re building a pattern.</em>
            </h2>
            <p>
              Review your history with context. Look for what repeats before
              deciding what needs to change.
            </p>
            <a className="inline-link" href="/methodology">
              See how we think about progress <ArrowUpRight size={19} />
            </a>
          </div>
          <figure className="pattern-figure">
            <div className="pattern-bars" aria-hidden="true">
              {[72, 81, 68, 84, 79, 89, 83, 78, 88, 92, 85, 90, 87, 91].map(
                (h, i) => (
                  <span key={i} style={{ height: h + "%" }} />
                ),
              )}
            </div>
            <figcaption>
              <b>Patterns, not perfection.</b>
              <span>Illustrative sequence · not a health outcome</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="container editorial-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A LITTLE KNOW-HOW</span>
            <h2>
              Good questions.
              <br />
              <em>Thoughtful answers.</em>
            </h2>
          </div>
          <a className="inline-link" href="/articles">
            Explore the journal <ArrowUpRight size={20} />
          </a>
        </div>
        <div className="editorial-feature">
          <a className="featured-image" href={"/articles/" + prep.slug}>
            <FoodImage name="breakfast" />
          </a>
          <div>
            <span className="eyebrow">MEALS & MACROS · {prep.readTime}</span>
            <a href={"/articles/" + prep.slug}>
              <h3>{prep.title}</h3>
            </a>
            <p>{prep.excerpt}</p>
            <a className="inline-link" href={"/articles/" + prep.slug}>
              Read the guide <ArrowUpRight size={20} />
            </a>
          </div>
        </div>
        <div className="editorial-links">
          {[articles[0], articles[1]].map((a) => (
            <a key={a.slug} href={"/articles/" + a.slug}>
              <span className="eyebrow">{a.category}</span>
              <h3>{a.title}</h3>
              <ArrowUpRight size={22} />
            </a>
          ))}
        </div>
      </section>
      <CTA />
    </>
  );
}
export function Features() {
  return (
    <>
      <PageIntro
        eyebrow="FIND YOUR FLOW"
        title="Built around the way you actually eat."
        description="A focused daily workflow: log what you eat, reuse your favourites, and understand the pattern over time."
      />
      <section className="container feature-split">
        <div>
          <span className="chapter">01 / KEEP IT CLEAR</span>
          <h2>
            Know where
            <br />
            your day stands.
          </h2>
          <p>
            Today brings your calories, protein, carbs, and fat together.
            Meal-by-meal totals make the next choice easier to see.
          </p>
          <ul className="check-list">
            <li>
              <Check />
              Daily targets and remaining macros
            </li>
            <li>
              <Check />
              Calories and macros by meal
            </li>
            <li>
              <Check />
              Everyday Quick Log
            </li>
          </ul>
          <span className="tag">Core tracking · Free</span>
        </div>
        <ProductPreview />
      </section>
      <section className="routine-band">
        <div className="container feature-split reverse">
          <LoggingDemo />
          <div>
            <span className="chapter">02 / MAKE REPEAT MEALS EASY</span>
            <h2>
              A familiar meal.
              <br />A faster log.
            </h2>
            <p>
              Create a meal template once, reuse it, and edit it as your routine
              changes. Try the local demo to see the idea in action.
            </p>
            <p>
              Free includes up to 10 saved templates. Premium adds unlimited
              templates and scheduled auto-log.
            </p>
            <a className="inline-link" href="/pricing">
              Compare the plans <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>
      <section className="container feature-split">
        <div>
          <span className="chapter">03 / LOOK AT THE PATTERN</span>
          <h2>
            More context.
            <br />
            Less overreacting.
          </h2>
          <p>
            History helps you review calories and macros across days. Insights
            help you interpret recurring patterns, with deeper ranges and charts
            in Premium.
          </p>
          <p>
            Free history covers 14 days. Past days are reviewed with their
            historical target context where available.
          </p>
          <a className="inline-link" href="/methodology">
            Understand the methodology <ArrowUpRight size={19} />
          </a>
        </div>
        <ProductPreview initial="history" />
      </section>
      <section className="container premium-feature">
        <span className="eyebrow">PREMIUM · GO A LITTLE DEEPER</span>
        <h2>
          When you want
          <br />
          <em>the bigger picture.</em>
        </h2>
        <div className="premium-columns">
          <div>
            <SlidersHorizontal />
            <h3>Explore a plan</h3>
            <p>
              Use the projection simulator to compare scenarios. Projections are
              estimates, not guaranteed outcomes.
            </p>
          </div>
          <div>
            <CalendarDays />
            <h3>Review more history</h3>
            <p>
              Access extended history, deeper insights, trend charts, and
              progress exports.
            </p>
          </div>
          <div>
            <BookOpen />
            <h3>Repeat with less effort</h3>
            <p>
              Unlimited templates, recurring auto-log, and an ad-free
              experience.
            </p>
          </div>
        </div>
      </section>
      <CTA title="Start with your next meal." />
    </>
  );
}
const comparisons = [
  ["Daily calories & macros", "Included", "Included"],
  ["Quick Log", "Included", "Included"],
  ["Saved templates", "Up to 10", "Unlimited"],
  ["Template creation / editing", "10 per week", "Unlimited"],
  ["History access", "14 days", "Extended history"],
  ["Core insight summary", "Included", "Included"],
  ["Advanced insights & charts", "—", "Included"],
  ["Recurring auto-log", "—", "Included"],
  ["Projection simulator", "—", "Included"],
  ["Progress exports", "—", "Included"],
  ["Ad-free experience", "—", "Included"],
];
export function Pricing() {
  return (
    <>
      <PageIntro
        eyebrow="ROOM TO START. ROOM TO GROW."
        title="Start free. Go deeper when it fits."
        description="Build your everyday tracking routine first. Premium adds depth, automation, and a little more room to explore."
      />
      <section className="container pricing-plans">
        <article className="price-card">
          <span className="eyebrow">FREE</span>
          <h2>The everyday essentials.</h2>
          <p className="price">$0</p>
          <p>For a clear daily routine.</p>
          <ul className="check-list">
            {[
              "Daily calories and macros",
              "Quick Log and 10 saved templates",
              "14 days of history",
              "Core insight summary",
            ].map((s) => (
              <li key={s}>
                <Check />
                {s}
              </li>
            ))}
          </ul>
          <a className="btn outline wide" href={LOGIN}>
            Start tracking free <ArrowUpRight size={18} />
          </a>
        </article>
        <article className="price-card premium-price">
          <span className="eyebrow">PREMIUM</span>
          <h2>A broader perspective.</h2>
          <p className="price price-pending">Check current pricing</p>
          <p>Available in your account.</p>
          <ul className="check-list">
            {[
              "Extended history and deeper insights",
              "Unlimited templates and auto-log",
              "Simulator and progress exports",
              "An ad-free experience",
            ].map((s) => (
              <li key={s}>
                <Check />
                {s}
              </li>
            ))}
          </ul>
          <a className="btn lime wide" href={LOGIN}>
            View plans in fitmacros <ArrowUpRight size={18} />
          </a>
        </article>
      </section>
      <p className="container pricing-disclosure">
        Review current Premium prices, billing terms, and any trial eligibility
        in your account before subscribing.
      </p>
      <section className="container comparison">
        <div className="section-heading">
          <h2>Find your fit.</h2>
          <p>Compare the everyday essentials with Premium features.</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>What’s included</TableHead>
              <TableHead>Free</TableHead>
              <TableHead>Premium</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comparisons.map((row) => (
              <TableRow key={row[0]}>
                {row.map((c, i) => (
                  <TableCell key={i}>{c}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="container narrow section-space">
        <h2>A few useful answers.</h2>
        <SearchableHelp
          sections={[
            {
              title: "Do I need Premium to get started?",
              body: "No. Free includes daily tracking, Quick Log, saved templates within the free limit, and recent history.",
            },
            {
              title: "Why are Premium prices not shown here?",
              body: "Prices and available offers are shown in your account. Review the current terms before starting a subscription.",
            },
            {
              title: "Will this page start a subscription?",
              body: "No. The buttons take you to the existing fitmacros sign-in page. A subscription starts only when you complete the checkout in your account.",
            },
          ]}
        />
      </section>
    </>
  );
}
export function ArticleHub() {
  const a = articles.find((a) => a.slug.startsWith("meal-prep"));
  return (
    <>
      <PageIntro
        eyebrow="THE FITMACROS JOURNAL"
        title="A little knowledge. A clearer routine."
        description="Practical guides to meals, macros, and making sense of your numbers. Grounded in evidence, with room for real life."
      />
      <section className="container article-hub-feature">
        <FoodImage name="breakfast" priority />
        <div>
          <span className="eyebrow">START WITH THE EVERYDAY</span>
          <h2>{a.title}</h2>
          <p>{a.excerpt}</p>
          <a className="btn" href={"/articles/" + a.slug}>
            Read the guide <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
      <section className="container section-space">
        <ArticleFilter
          articles={articles.map(
            ({ slug, title, excerpt, category, readTime, pillarKey }) => ({
              slug,
              title,
              excerpt,
              category,
              readTime,
              pillarKey,
            }),
          )}
          pillars={pillars}
        />
      </section>
    </>
  );
}
function SectionText({ section }: { section: any }) {
  return (
    <>
      {section.body && <p>{section.body}</p>}
      {section.paragraphs?.map((p: string) => (
        <p key={p}>{p}</p>
      ))}
      {section.bullets && (
        <ul>
          {section.bullets.map((b: string) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
    </>
  );
}
function References({ sources }: { sources: any[] }) {
  return (
    <section className="references" id="references">
      <span className="eyebrow">EVIDENCE & FURTHER READING</span>
      <h2>References</h2>
      <p>
        References support the evidence background. fitmacros-specific decision
        rules are product methodology unless a source supports a particular
        threshold.
      </p>
      <ol>
        {sources.map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.title}
              <ArrowUpRight size={14} />
            </a>
            <small>
              {s.publisher} · {s.year}
            </small>
            <p>{s.supports}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
export function EvidenceFigure() {
  return (
    <figure className="evidence-figure">
      <div className="evidence-row">
        <span>Starting estimate</span>
        <ArrowRight />
        <span>Tracking evidence</span>
        <ArrowRight />
        <span>Your decision</span>
      </div>
      <figcaption>
        Recommendations inform your plan. They do not silently replace your
        active targets.
      </figcaption>
    </figure>
  );
}
export function Article({ slug }: { slug: string }) {
  const a = articles.find((a) => a.slug === slug);
  if (!a) return null;
  const meal = a.pillarKey === "meals-macros";
  return (
    <>
      <div className="container breadcrumb">
        <a href="/articles">Journal</a>
        <span>/</span>
        <span>{a.category}</span>
      </div>
      <header className="article-header container">
        <span className="eyebrow">{a.category}</span>
        <h1>{a.title}</h1>
        <p>{a.excerpt}</p>
        <div className="article-byline">
          <span className="publisher-monogram">f.</span>
          <span>
            <b>fitmacros</b>
            <small>
              Published {a.publishedAt} · Updated {a.updatedAt}
            </small>
          </span>
          <span>{a.readTime}</span>
        </div>
      </header>
      <div className="container article-cover">
        {meal ? (
          <FoodImage name="breakfast" priority />
        ) : (
          <div className={"typographic-cover art-" + a.pillarKey}>
            <span className="eyebrow">
              {pillars.find((p) => p.key === a.pillarKey)?.title}
            </span>
            <strong>
              {a.pillarKey === "targets-metabolism"
                ? "Start with an estimate.\nBuild with evidence."
                : a.pillarKey === "execution-adherence"
                  ? "A routine you can repeat."
                  : "Give the pattern time."}
            </strong>
            <span>THE FITMACROS JOURNAL</span>
          </div>
        )}
      </div>
      <div className="container reading-layout">
        <aside className="reading-toc">
          <span className="eyebrow">IN THIS GUIDE</span>
          <nav aria-label="Article contents">
            {a.sections.map((s: any, i: number) => (
              <a href={"#section-" + i} key={i}>
                {s.heading}
              </a>
            ))}
            <a href="#references">References</a>
          </nav>
          <PrintButton />
        </aside>
        <article className="prose">
          <div className="article-introduction">
            {a.introduction.map((p: string) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {a.sections.map((s: any, i: number) => (
            <section key={i} id={"section-" + i}>
              <h2>{s.heading}</h2>
              <SectionText section={s} />
            </section>
          ))}
          <div className="article-takeaway">
            <span className="eyebrow">TAKE IT WITH YOU</span>
            {a.conclusion.map((p: string) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="educational-note">
            Educational information only. It is not medical advice, diagnosis,
            or treatment, and individual nutrition needs can vary.{" "}
            <a href="/methodology">Our content methodology</a>.
          </p>
          <References sources={a.sourceReferences} />
        </article>
      </div>
      <section className="container related-section">
        <span className="eyebrow">KEEP EXPLORING</span>
        <h2>One thought leads to another.</h2>
        <div className="related-grid">
          {a.relatedSlugs
            .map((s: string) => articles.find((x) => x.slug === s))
            .filter(Boolean)
            .map((r: any) => (
              <a key={r.slug} href={"/articles/" + r.slug}>
                <span className="eyebrow">{r.category}</span>
                <h3>{r.title}</h3>
                <span className="inline-link">
                  Read guide <ArrowUpRight size={17} />
                </span>
              </a>
            ))}
        </div>
      </section>
      <CTA title="Put a little clarity into practice." />
    </>
  );
}
export function Methodology() {
  return (
    <>
      <PageIntro
        eyebrow="OUR METHODOLOGY"
        title={methodology.title}
        description={methodology.description}
      />
      <div className="container">
        <EvidenceFigure />
      </div>
      <div className="container reading-layout">
        <aside className="reading-toc">
          <span className="eyebrow">THE APPROACH</span>
          <nav aria-label="Methodology contents">
            {methodology.sections.map((s, i) => (
              <a href={"#method-" + i} key={i}>
                {s.heading}
              </a>
            ))}
            <a href="#references">References</a>
          </nav>
        </aside>
        <article className="prose">
          {methodology.introduction.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {methodology.sections.map((s, i) => (
            <section id={"method-" + i} key={i}>
              <h2>{s.heading}</h2>
              <SectionText section={s} />
            </section>
          ))}
          <p className="educational-note">
            {methodology.disclaimer} · Updated {methodology.updatedAt}
          </p>
          <References sources={methodology.sourceReferences} />
          <h2>Read the reasoning</h2>
          <ul>
            {methodology.relatedArticleSlugs.map((s) => (
              <li key={s}>
                <a href={"/articles/" + s}>
                  {articles.find((a) => a.slug === s)?.title}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </>
  );
}
export function About() {
  return (
    <>
      <section className="about-hero container">
        <div>
          <span className="eyebrow">A MORE FOCUSED APPROACH</span>
          <h1>
            Less time tracking.
            <br />
            <em>More time living.</em>
          </h1>
          <p>
            fitmacros is built around a simple idea: your macro tracker should
            make your everyday routine easier to repeat.
          </p>
        </div>
        <FoodImage name="breakfast" priority />
      </section>
      <section className="container manifesto">
        <span className="eyebrow">WHY WE’RE HERE</span>
        <h2>
          A tool for your life.
          <br />
          Not another thing
          <br />
          <em>to keep up with.</em>
        </h2>
        <div>
          <p>
            Log your meals. Know your targets. Reuse what works. Understand your
            patterns. That’s the work fitmacros is here to make simpler.
          </p>
          <p>
            For people who rotate through familiar breakfasts, prep their
            lunches, or keep a few go-to meals, tracking should get easier with
            every repeat.
          </p>
          <a className="inline-link" href="/features">
            Explore the workflow <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
      <section className="container principles">
        {[
          [
            "01",
            "Clarity over clutter.",
            "Calories and macros stay visible. Useful numbers take priority over another feed to scroll.",
          ],
          [
            "02",
            "A repeatable routine.",
            "Saved meals and templates treat familiar food as a normal part of life.",
          ],
          [
            "03",
            "Your plan stays yours.",
            "Recommendations can inform your choices. They do not silently replace your active targets.",
          ],
        ].map(([n, t, p]) => (
          <div key={n}>
            <span>{n}</span>
            <h3>{t}</h3>
            <p>{p}</p>
          </div>
        ))}
      </section>
      <section className="container trust-section">
        <ShieldCheck size={36} />
        <h2>Trust takes care.</h2>
        <p>
          Public guidance should explain its evidence and its limits. Our guides
          are published by fitmacros, without invented experts, testimonials, or
          medical endorsements.
        </p>
        <a className="inline-link" href="/methodology">
          Read our methodology <ArrowUpRight size={18} />
        </a>
        <a className="inline-link" href="/privacy">
          Your data and privacy <ArrowUpRight size={18} />
        </a>
      </section>
      <CTA />
    </>
  );
}
const helpLinks = [
  {
    title: "Quick answers",
    body: "Product basics, saved meals, and your account.",
    href: "/faq",
    Icon: HelpCircle,
  },
  {
    title: "Something not working?",
    body: "Practical steps for sign-in, sync, and billing issues.",
    href: "/troubleshooting",
    Icon: LifeBuoy,
  },
  {
    title: "Service status",
    body: "Where to look for current service information.",
    href: "/status",
    Icon: CalendarDays,
  },
  {
    title: "Contact fitmacros",
    body: "Billing, account, business, and company inquiries.",
    href: "/contact",
    Icon: Mail,
  },
];
export function Support() {
  return (
    <>
      <PageIntro
        eyebrow="HERE TO HELP"
        title="Let’s find your next step."
        description="A quick answer, a practical fix, or a little help from fitmacros. Start with what you need."
      />
      <section className="container support-grid">
        {helpLinks.map(({ title, body, href, Icon }) => (
          <a href={href} key={href}>
            <Icon size={28} />
            <h2>{title}</h2>
            <p>{body}</p>
            <ArrowUpRight size={22} />
          </a>
        ))}
      </section>
      <section className="container support-note">
        <h2>A useful message starts with a little context.</h2>
        <p>
          Tell us which screen you were on, what you expected, what happened,
          and roughly when. If you’ve already tried a recovery step, mention
          that too.
        </p>
        <p>
          For product ideas and bug feedback, use Feedback from More in your
          signed-in account.
        </p>
        <a className="inline-link" href={LOGIN}>
          Open fitmacros <ArrowUpRight size={18} />
        </a>
      </section>
    </>
  );
}
export function Contact() {
  return (
    <>
      <div className="container contact-layout">
        <div className="contact-aside">
          <span className="eyebrow">CONTACT FITMACROS</span>
          <h1>
            A question?
            <br />
            <em>Let’s talk.</em>
          </h1>
          <p>
            For billing, account, partnership, press, and company questions.
          </p>
          <div className="contact-help">
            <LifeBuoy />
            <h2>Looking for a quick fix?</h2>
            <p>The support center may have the answer you need.</p>
            <a href="/support" className="inline-link">
              Find help <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <ContactForm presentation="modern" />
      </div>
    </>
  );
}
export function HelpPage({ kind }: { kind: string }) {
  const p = info[kind];
  return (
    <>
      <PageIntro
        eyebrow="SUPPORT / HELP YOURSELF"
        title={p.title}
        description={p.description}
      />
      <section className="container narrow help-content">
        <SearchableHelp sections={p.sections} />
      </section>
      <section className="container help-escalation">
        <h2>Still need a hand?</h2>
        <p>Tell fitmacros what happened and what you’ve already tried.</p>
        <a className="btn" href="/contact">
          Contact fitmacros <ArrowUpRight size={18} />
        </a>
      </section>
    </>
  );
}
export function Roadmap() {
  return (
    <>
      <PageIntro
        eyebrow="WHERE WE’RE HEADING"
        title="A focused product. A thoughtful next step."
        description="Our product direction. Planned work has no promised launch date."
      />
      <section className="container roadmap">
        {roadmap.map((s, i) => (
          <article key={s.label}>
            <div className="roadmap-index">0{i + 1}</div>
            <div>
              <span className="tag">
                {i === 0 ? "Current foundation" : s.label}
              </span>
              <h2>
                {
                  [
                    "The everyday foundation.",
                    "Carrying the routine forward.",
                    "Ideas worth exploring.",
                    "Keeping our focus.",
                  ][i]
                }
              </h2>
              <p>
                {i === 0
                  ? "The core workflows that support your everyday tracking routine."
                  : s.description}
              </p>
              <ul>
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
export function Careers() {
  return (
    <>
      <PageIntro
        eyebrow="WORK WITH PURPOSE"
        title="Good work starts with a clear purpose."
        description="fitmacros values careful engineering, thoughtful design, and tools that stay useful in everyday life."
      />
      <section className="container careers-panel">
        <span className="tag">No open roles currently listed</span>
        <h2>
          A deliberate approach
          <br />
          to growing.
        </h2>
        <p>{info.careers.sections[0].body}</p>
        <p>{info.careers.sections[1].body}</p>
        <a className="btn" href="/contact">
          Express future interest <ArrowUpRight size={19} />
        </a>
      </section>
    </>
  );
}
export function Status() {
  return (
    <>
      <PageIntro
        eyebrow="SERVICE INFORMATION"
        title="A clear picture starts with verified information."
        description="This page does not provide automated service monitoring."
      />
      <section className="container status-panel">
        <span className="status-icon">
          <HelpCircle size={30} />
        </span>
        <div>
          <span className="eyebrow">CURRENT STATUS</span>
          <h2>Live status not verified.</h2>
          <p>
            Live monitoring data is not available on this page. If sign-in, data
            sync, or billing is not working, try the troubleshooting guide or
            contact support.
          </p>
          <a className="btn outline" href="/troubleshooting">
            Open troubleshooting <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
      <section className="container support-grid compact">
        {helpLinks
          .filter((x) => x.href !== "/status")
          .map(({ title, body, href, Icon }) => (
            <a key={href} href={href}>
              <Icon />
              <h2>{title}</h2>
              <p>{body}</p>
              <ArrowUpRight />
            </a>
          ))}
      </section>
    </>
  );
}
export function DeleteAccount() {
  return (
    <>
      <PageIntro
        eyebrow="YOUR ACCOUNT, YOUR CHOICE"
        title="Deleting your fitmacros account."
        description={info.deleteAccount.description}
      />
      <section className="container reading-layout">
        <aside className="reading-toc">
          <LockKeyhole size={30} />
          <p>Account deletion requires your authenticated account session.</p>
          <a className="btn" href={LOGIN}>
            Sign in to continue <ArrowUpRight size={18} />
          </a>
        </aside>
        <article className="prose">
          {info.deleteAccount.sections.map((s: any) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <SectionText section={s} />
            </section>
          ))}
          <div className="educational-note">
            This public page cannot delete an account. After signing in, use the
            existing in-app Delete Account flow. If you cannot access your
            account, <a href="/contact">contact fitmacros</a>.
          </div>
        </article>
      </section>
    </>
  );
}
export function Legal({ kind }: { kind: string }) {
  const sections: any[] =
    kind === "terms"
      ? terms
      : kind === "privacy"
        ? privacy
        : info.cookies.sections;
  const title =
    kind === "terms"
      ? "Terms of Service"
      : kind === "privacy"
        ? "Privacy Policy"
        : "Cookie Policy";
  return (
    <>
      <PageIntro
        eyebrow="CLARITY & TRUST"
        title={title}
        description={
          kind === "terms"
            ? "The terms governing access to fitmacros, account responsibilities, subscriptions, and use of the service."
            : kind === "privacy"
              ? "How fitmacros collects, uses, stores, and protects personal data."
              : info.cookies.description
        }
      />
      <div className="container legal-notice">
        Please review these policies before using fitmacros. You can manage
        optional cookie preferences on the Cookies page.
      </div>
      <div className="container reading-layout legal-layout">
        <aside className="reading-toc">
          <nav aria-label="Policy contents">
            {sections.map((s, i) => (
              <a href={"#policy-" + i} key={i}>
                {String(i + 1).padStart(2, "0")} · {s.title}
              </a>
            ))}
          </nav>
          <PrintButton />
        </aside>
        <article className="prose legal-prose">
          {sections.map((s, i) => (
            <section id={"policy-section-" + i} key={i}>
              <h2 id={"policy-" + i}>{s.title}</h2>
              <SectionText section={s} />
            </section>
          ))}
          {kind === "cookies" && <CookiePreferences />}
          <div className="legal-crosslinks">
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/cookies">Cookies</a>
            <a href="/contact">Contact</a>
          </div>
        </article>
      </div>
    </>
  );
}
export function PublicPage({ path }: { path: string }) {
  if (path === "/") return <Home />;
  if (path === "/features") return <Features />;
  if (path === "/pricing") return <Pricing />;
  if (path === "/articles") return <ArticleHub />;
  if (path.startsWith("/articles/")) return <Article slug={path.slice(10)} />;
  if (path === "/about") return <About />;
  if (path === "/methodology") return <Methodology />;
  if (path === "/support") return <Support />;
  if (path === "/contact") return <Contact />;
  if (path === "/faq" || path === "/troubleshooting")
    return <HelpPage kind={path.slice(1)} />;
  if (path === "/roadmap") return <Roadmap />;
  if (path === "/careers") return <Careers />;
  if (path === "/status") return <Status />;
  if (path === "/delete-account") return <DeleteAccount />;
  return <Legal kind={path.slice(1)} />;
}
