# Session 4 Patches — SEO Pre-rendering (SSG)

## What's Included

| # | Fix | Files | Type |
|---|-----|-------|------|
| 4.1 | **Pre-render script** — generates static HTML for all 11 indexable public routes at build time | `scripts/prerender-public-pages.mjs` | NEW |
| 4.2 | **Build pipeline updated** — adds `seo:prerender` step between `vite build` and `seo:validate` | `package.json` | Replace |

## How to Apply

### Replace:
```
package.json
```

### Add:
```
scripts/prerender-public-pages.mjs
```

## What This Does

After `vite build` completes, the new `seo:prerender` script:

1. Reads the built `dist/index.html` (the SPA shell with all JS/CSS bundle references)
2. For each of the 11 indexable public routes from `routeManifest.js`:
   - Replaces `<title>`, `<meta description>`, canonical URL, OG tags, Twitter tags, and robots tag with route-specific values
   - Injects JSON-LD structured data (SoftwareApplication for homepage, BreadcrumbList for others)
   - Injects semantic HTML content (h1, h2, p, ul) inside `<div id="root">` from the content data files
3. Writes each as a separate HTML file: `dist/features.html`, `dist/pricing.html`, `dist/about.html`, etc.
4. Overwrites `dist/index.html` with the pre-rendered homepage

### How Vercel Serves It

Vercel's static file resolution checks for `.html` files before hitting rewrites. When a crawler (or user) requests `/features`:

1. Vercel checks for `/features` → not found
2. Vercel checks for `/features.html` → **found** → serves pre-rendered HTML
3. The HTML loads the same JS bundles → SPA hydrates on top → app works normally

For authenticated routes (e.g., `/today`), there's no pre-rendered file, so Vercel falls through to the catch-all rewrite → `index.html` → SPA boots normally.

**No changes to vercel.json are needed.**

### What Crawlers See Now

**Before (client-side only):**
```html
<div id="root"></div>
```

**After (pre-rendered):**
```html
<div id="root">
  <article id="prerendered-content" data-route="/features">
    <h1>Macro tracking features for faster daily use</h1>
    <p>Features</p>
    <p>Everything you need to track macros efficiently.</p>
    <section>
      <h2>Daily macro tracking</h2>
      <p>Log calories, protein, carbs, and fat with a layout designed to stay quick...</p>
    </section>
    ...
  </article>
</div>
```

The pre-rendered content is simple semantic HTML with no styles — it exists purely for crawlers. Once the SPA JavaScript loads, React takes over `<div id="root">` and replaces it with the full interactive UI.

## Files Generated in dist/

After `npm run build`, you should see these new files in `dist/`:

```
dist/index.html          ← homepage (pre-rendered, overwrites original)
dist/features.html
dist/pricing.html
dist/about.html
dist/contact.html
dist/support.html
dist/careers.html
dist/feedback.html
dist/terms.html
dist/privacy.html
dist/cookies.html
```

## Testing Checklist

### Build Verification
- [ ] `npm run build` completes without errors
- [ ] Console shows "Pre-rendered 11 public pages."
- [ ] All 11 HTML files exist in `dist/`
- [ ] `npm run seo:validate` still passes

### Content Verification
- [ ] `cat dist/index.html | grep "prerendered-content"` → found
- [ ] `cat dist/features.html | grep "<h1>"` → shows "Macro tracking features..."
- [ ] `cat dist/pricing.html | grep "application/ld+json"` → JSON-LD present
- [ ] Each file has the correct `<title>`, `<meta description>`, and `<link rel="canonical">`

### Crawler Simulation
- [ ] `curl -s https://your-preview-url/features | grep "<h1>"` → real content, not empty div
- [ ] Test with Google Rich Results Test (https://search.google.com/test/rich-results)
- [ ] Test with Facebook Sharing Debugger (https://developers.facebook.com/tools/debug/)

### SPA Hydration (critical — nothing should break)
- [ ] Visit / → landing page renders normally, interactive
- [ ] Visit /features → features page renders normally
- [ ] Visit /pricing → pricing page renders normally
- [ ] Visit /login → login screen works
- [ ] Sign in → dashboard loads
- [ ] All app functionality works as before
- [ ] View page source → pre-rendered content visible
- [ ] After JS loads → React replaces pre-rendered content seamlessly

### Deploy to Vercel Preview
- [ ] Deploy to a preview branch first
- [ ] Verify all public routes serve pre-rendered HTML
- [ ] Verify authenticated routes still get the SPA shell
- [ ] No 404s on any existing route
