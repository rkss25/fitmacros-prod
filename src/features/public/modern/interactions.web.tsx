"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "expo-router";
import useConsentPreferences from "@/lib/hooks/useConsentPreferences";
import {
  Menu,
  ArrowUpRight,
  ArrowRight,
  Check,
  Plus,
  Minus,
  Utensils,
  BookOpen,
  CalendarDays,
  BarChart3,
  Search,
  RefreshCw,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./primitives.web";
export const LOGIN = "/login";
export function Header({ authenticated = false }: { authenticated?: boolean }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = [
    ["Features", "/features"],
    ["Pricing", "/pricing"],
    ["Articles", "/articles"],
    ["Support", "/support"],
  ];
  const [open, setOpen] = useState(false);
  function close() {
    dialog.current?.close();
    setOpen(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    dialog.current?.close();
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const surface = dialog.current?.closest<HTMLElement>(".fm-public-design");
    if (!surface) return;
    const previous = surface.style.overflow;
    surface.style.overflow = "hidden";
    return () => {
      surface.style.overflow = previous;
    };
  }, [open]);
  return (
    <header className="header">
      <a className="wordmark" href="/" aria-label="fitmacros home">
        fitmacros<span className="brand-period">.</span>
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([t, u]) => (
          <a key={u} href={u} aria-current={path === u ? "page" : undefined}>
            {t}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <a className="sign-in" href={authenticated ? "/today" : LOGIN}>
          {authenticated ? "Open app" : "Sign in"}
        </a>
        <a className="btn small" href={authenticated ? "/today" : LOGIN}>
          {authenticated ? "Open app" : "Get started"}{" "}
          <ArrowUpRight size={16} />
        </a>
        <button
          ref={trigger}
          className="menu-button"
          aria-label="Open navigation"
          aria-expanded={open}
          aria-controls="public-mobile-menu"
          onClick={() => {
            dialog.current?.showModal();
            setOpen(true);
          }}
        >
          <Menu />
        </button>
        <dialog
          ref={dialog}
          id="public-mobile-menu"
          className="mobile-dialog"
          aria-labelledby="public-menu-title"
          onCancel={close}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="mobile-dialog-inner">
            <div className="mobile-menu-heading">
              <h2 id="public-menu-title" className="wordmark">
                fitmacros.
              </h2>
              <button
                className="text-button"
                onClick={close}
                aria-label="Close navigation"
              >
                Close
              </button>
            </div>
            <nav aria-label="Mobile navigation">
              {[
                ...links,
                ["About", "/about"],
                [
                  authenticated ? "Open app" : "Sign in",
                  authenticated ? "/today" : LOGIN,
                ],
              ].map(([t, u]) => (
                <a
                  key={u}
                  href={u}
                  aria-current={path === u ? "page" : undefined}
                  onClick={close}
                >
                  {t}
                  <ArrowUpRight size={20} />
                </a>
              ))}
            </nav>
          </div>
        </dialog>
      </div>
    </header>
  );
}
export function MotionObserver() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-seen");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.16 },
    );
    document
      .querySelectorAll("[data-story]")
      .forEach((e) => observer.observe(e));
    return () => observer.disconnect();
  }, []);
  return null;
}
const meals = [
  {
    name: "Yogurt, oats & berries",
    meal: "Breakfast",
    p: 30,
    c: 46,
    f: 8,
    k: 376,
  },
  { name: "Chicken & rice bowl", meal: "Lunch", p: 45, c: 65, f: 18, k: 602 },
  { name: "Cottage cheese & fruit", meal: "Snack", p: 25, c: 28, f: 6, k: 266 },
];
export function MacroBars({
  p = 100,
  c = 139,
  f = 32,
}: {
  p?: number;
  c?: number;
  f?: number;
}) {
  return (
    <div className="macro-bars">
      {[
        ["Protein", p, 150, "protein"],
        ["Carbs", c, 240, "carbs"],
        ["Fat", f, 60, "fat"],
      ].map(([name, n, target, cls]) => (
        <div key={name} className={String(cls)}>
          <div className="macro-label">
            <span>{name}</span>
            <span>
              <b>{n}g</b> / {target}g
            </span>
          </div>
          <div className="track">
            <span
              style={{
                width: `${Math.min(100, (Number(n) / Number(target)) * 100)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
export function ProductPreview({ initial = "today" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="product-frame">
      <div className="product-top">
        <span className="wordmark mini">fitmacros.</span>
        <span className="demo-label">INTERACTIVE PREVIEW</span>
      </div>
      <Tabs value={value} onValueChange={setValue}>
        <TabsList className="product-tabs" aria-label="Product examples">
          <TabsTrigger value="today">
            <Utensils size={16} /> Today
          </TabsTrigger>
          <TabsTrigger value="meals">
            <BookOpen size={16} /> Meals
          </TabsTrigger>
          <TabsTrigger value="history">
            <CalendarDays size={16} /> History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="today" className="preview-panel">
          <div className="preview-heading">
            <div>
              <span className="eyebrow">YOUR DAY, AT A GLANCE</span>
              <h3>Looking good, Alex.</h3>
            </div>
            <span className="subtle">Sample day</span>
          </div>
          <div className="today-grid">
            <div className="energy-summary">
              <div className="energy-ring">
                <span>
                  <b>1,244</b>
                  <small>kcal logged</small>
                </span>
              </div>
              <div className="energy-caption">
                <b>856</b> kcal remaining<span>Daily target · 2,100 kcal</span>
              </div>
            </div>
            <div>
              <MacroBars />
              <div className="nutrition-note">
                Your totals, in one clear view.
              </div>
            </div>
          </div>
          <div className="food-list">
            {meals.map((m) => (
              <div key={m.name} className="food-row">
                <div className="meal-dot">
                  <Utensils size={18} />
                </div>
                <div>
                  <small>{m.meal}</small>
                  <b>{m.name}</b>
                </div>
                <span>
                  {m.k}
                  <small>kcal</small>
                </span>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="meals" className="preview-panel">
          <div className="preview-heading">
            <div>
              <span className="eyebrow">SAVE IT. REUSE IT.</span>
              <h3>Your everyday favourites.</h3>
            </div>
            <BookOpen />
          </div>
          <div className="saved-meals">
            {meals.map((m, i) => (
              <div key={m.name}>
                <img
                  src={
                    i === 1
                      ? "/images/public-modern/bowl-640.webp"
                      : "/images/public-modern/breakfast-640.webp"
                  }
                  alt=""
                  width="160"
                  height="110"
                  loading="lazy"
                />
                <div>
                  <h4>{m.name}</h4>
                  <p>
                    {m.k} kcal · {m.p}g protein
                  </p>
                  <a href="#logging-demo">
                    Try logging a meal <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className="subtle">
            Saved combinations keep repeat meals ready to log.
          </p>
        </TabsContent>
        <TabsContent value="history" className="preview-panel">
          <div className="preview-heading">
            <div>
              <span className="eyebrow">THE PATTERN BEHIND THE DAY</span>
              <h3>A week in perspective.</h3>
            </div>
            <span className="tag">Sample week</span>
          </div>
          <WeekChart />
          <div className="history-summary">
            <span>
              <b>2,070</b>Average kcal / day
            </span>
            <span>
              <b>148g</b>Average protein / day
            </span>
          </div>
          <p className="subtle">
            Illustrative values. Review logged days against the targets active
            at the time.
          </p>
        </TabsContent>
      </Tabs>
      <p className="preview-caption">
        Design concept · synthetic data · verified product workflows
      </p>
    </div>
  );
}
export function WeekChart() {
  const values = [2040, 2120, 1980, 2100, 2080, 2140, 2030];
  return (
    <figure className="week-figure">
      <div className="chart-key">
        <span>Calories logged</span>
        <span>Target: 2,100 kcal</span>
      </div>
      <div
        className="week-chart"
        role="img"
        aria-label="Illustrative daily calories: Monday 2040, Tuesday 2120, Wednesday 1980, Thursday 2100, Friday 2080, Saturday 2140, Sunday 2030. Target 2100."
      >
        {values.map((v, i) => (
          <div key={i}>
            <span className="bar-value">{v.toLocaleString()}</span>
            <div className="week-bar" style={{ height: `${v / 25}px` }} />
            <small>{["M", "T", "W", "T", "F", "S", "S"][i]}</small>
          </div>
        ))}
      </div>
      <figcaption>One day is a snapshot. A week gives you context.</figcaption>
    </figure>
  );
}
export function LoggingDemo() {
  const [step, setStep] = useState(0),
    [food, setFood] = useState(1),
    [serving, setServing] = useState(1),
    [meal, setMeal] = useState("Lunch");
  const heading = useRef<HTMLHeadingElement>(null);
  const f = meals[food];
  function changeStep(n: number) {
    setStep(n);
    setTimeout(() => heading.current?.focus(), 0);
  }
  return (
    <div className="logging-demo" id="logging-demo">
      <div className="demo-top">
        <span className="demo-label">LOCAL-ONLY DEMO</span>
        <span>0{step + 1} / 03</span>
      </div>
      <div className="demo-progress" aria-hidden="true">
        {[0, 1, 2].map((n) => (
          <span key={n} className={step >= n ? "complete" : ""} />
        ))}
      </div>
      <div key={step} className="demo-stage">
        <h3 ref={heading} tabIndex={-1}>
          {
            [
              "What’s on your plate?",
              "Make it your portion.",
              "A little less admin.",
            ][step]
          }
        </h3>
        {step === 0 ? (
          <>
            <p>Choose a saved meal to try Quick Log.</p>
            <div className="food-options">
              {meals.map((m, i) => (
                <button
                  key={m.name}
                  onClick={() => {
                    setFood(i);
                    changeStep(1);
                  }}
                >
                  <span>
                    <b>{m.name}</b>
                    <small>
                      {m.k} kcal · {m.p}g protein
                    </small>
                  </span>
                  <Plus size={20} />
                </button>
              ))}
            </div>
          </>
        ) : step === 1 ? (
          <>
            <p>{f.name}</p>
            <label className="field-label" htmlFor="meal-select">
              Log to
            </label>
            <select
              id="meal-select"
              className="form-select"
              value={meal}
              onChange={(e) => setMeal(e.target.value)}
            >
              {["Breakfast", "Lunch", "Dinner", "Snack"].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <div className="serving-row">
              <span>Servings</span>
              <div className="stepper">
                <button
                  aria-label="Decrease servings"
                  disabled={serving <= 0.5}
                  onClick={() => setServing((s) => s - 0.5)}
                >
                  <Minus size={18} />
                </button>
                <output aria-live="polite">{serving}</output>
                <button
                  aria-label="Increase servings"
                  disabled={serving >= 3}
                  onClick={() => setServing((s) => s + 0.5)}
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
            <div className="demo-macros">
              <b>
                {Math.round(f.k * serving)}
                <small>kcal</small>
              </b>
              <span>
                {f.p * serving}g<small>protein</small>
              </span>
              <span>
                {f.c * serving}g<small>carbs</small>
              </span>
              <span>
                {f.f * serving}g<small>fat</small>
              </span>
            </div>
            <button className="btn wide" onClick={() => changeStep(2)}>
              Log demo meal <ArrowRight size={18} />
            </button>
            <button className="text-button" onClick={() => changeStep(0)}>
              Choose another meal
            </button>
          </>
        ) : (
          <div className="demo-success">
            <span className="success-mark">
              <Check size={32} />
            </span>
            <h4>Added to your demo {meal.toLowerCase()}.</h4>
            <p>
              {serving} serving{serving !== 1 ? "s" : ""} of{" "}
              {f.name.toLowerCase()} · {Math.round(f.k * serving)} kcal.
            </p>
            <p className="subtle">
              This was a simulation. Nothing was saved to an account.
            </p>
            <button
              className="btn"
              onClick={() => {
                setServing(1);
                changeStep(0);
              }}
            >
              <RefreshCw size={17} /> Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
export function SearchableHelp({ sections }: { sections: any[] }) {
  const [q, setQ] = useState("");
  const filtered = sections.filter((s) =>
    (s.title + " " + s.body + " " + s.bullets?.join(" "))
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <div>
      <label className="search-field">
        <Search size={20} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find an answer…"
          aria-label="Search help"
        />
      </label>
      <p className="subtle" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "answer" : "answers"}
      </p>
      <div className="help-accordions">
        {filtered.map((s, i) => (
          <details key={s.title}>
            <summary>
              {s.title}
              <Plus size={18} />
            </summary>
            <div>
              {s.body && <p>{s.body}</p>}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b: string) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </div>
      {!filtered.length && (
        <p>
          No matching answers. Try a different phrase, or{" "}
          <a href="/contact">contact fitmacros</a>.
        </p>
      )}
    </div>
  );
}
export function ArticleFilter({
  articles,
  pillars,
}: {
  articles: any[];
  pillars: any[];
}) {
  const [topic, setTopic] = useState("all");
  const [q, setQ] = useState("");
  const results = articles.filter(
    (a) =>
      (topic === "all" || a.pillarKey === topic) &&
      (a.title + " " + a.excerpt).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="article-controls">
        <label className="search-field">
          <Search size={19} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search articles"
            placeholder="Find your next read"
          />
        </label>
        <select
          className="form-select"
          aria-label="Article topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="all">All topics</option>
          {pillars.map((p) => (
            <option key={p.key} value={p.key}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <p className="subtle" aria-live="polite">
        {results.length} guides
      </p>
      <div className="article-grid">
        {results.map((a, i) => (
          <a className="article-card" href={"/articles/" + a.slug} key={a.slug}>
            <div className={"article-art art-" + a.pillarKey}>
              {a.pillarKey === "meals-macros" ? (
                <img
                  src="/images/public-modern/breakfast-640.webp"
                  width="640"
                  height="426"
                  loading="lazy"
                  alt="Yogurt, berries, and oats arranged for breakfast"
                />
              ) : (
                <>
                  <span className="art-category">
                    {pillars.find((p) => p.key === a.pillarKey)?.title}
                  </span>
                  <strong>
                    {a.pillarKey === "targets-metabolism"
                      ? "A starting point."
                      : a.pillarKey === "execution-adherence"
                        ? "The everyday matters."
                        : "Look at the pattern."}
                  </strong>
                  <span className="art-rule" />
                </>
              )}
            </div>
            <div className="article-card-meta">
              {a.category}
              <span>{a.readTime}</span>
            </div>
            <h3>{a.title}</h3>
            <p>{a.excerpt}</p>
            <span className="read-link">
              Read guide <ArrowUpRight size={17} />
            </span>
          </a>
        ))}
      </div>
      {!results.length && (
        <p>No matching guides. Try another topic or search.</p>
      )}
    </>
  );
}
export function CookiePreferences() {
  const { consent, savePreferences, rejectNonEssential } =
    useConsentPreferences();
  const [analytics, setAnalytics] = useState(Boolean(consent.analytics)),
    [marketing, setMarketing] = useState(Boolean(consent.marketing)),
    [message, setMessage] = useState("");
  useEffect(() => {
    setAnalytics(Boolean(consent.analytics));
    setMarketing(Boolean(consent.marketing));
  }, [consent.analytics, consent.marketing]);
  return (
    <div className="cookie-controls">
      <h2>Your cookie preferences</h2>
      <p>
        Essential storage keeps fitmacros working. You choose whether to allow
        optional analytics and marketing.
      </p>
      <label className="checkbox-row">
        <input type="checkbox" checked disabled /> Essential · required
      </label>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={analytics}
          onChange={(e) => setAnalytics(e.target.checked)}
        />{" "}
        Analytics
      </label>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={marketing}
          onChange={(e) => setMarketing(e.target.checked)}
        />{" "}
        Marketing
      </label>
      <div className="actions">
        <button
          className="btn"
          onClick={() => {
            savePreferences({ analytics, marketing });
            setMessage("Your preferences have been applied.");
          }}
        >
          Save preferences
        </button>
        <button
          className="btn outline"
          onClick={() => {
            rejectNonEssential();
            setAnalytics(false);
            setMarketing(false);
            setMessage("Optional cookies have been turned off.");
          }}
        >
          Reject optional
        </button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
export function PrintButton() {
  return (
    <button className="text-button" onClick={() => window.print()}>
      Print this page
    </button>
  );
}
