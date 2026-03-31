# fitmacros G1 SEO Foundation - Canonical Routing and Indexing Specification

## Purpose

This document defines the technical SEO foundation for fitmacros Phase G1. It establishes a single source of truth for route classification, metadata behavior, canonical routing, sitemap inclusion, robots policy, and server-side indexing protection.

## Route classes

### 1. Canonical public routes
These routes are legitimate public pages, can be crawled, and must appear in the sitemap.

- /
- /about
- /contact
- /support
- /careers
- /feedback
- /terms
- /privacy
- /cookies

Rules:
- indexable in metadata
- canonical tag required
- Open Graph and Twitter metadata required
- included in sitemap.xml
- not blocked by robots.txt

### 2. Public resolver or utility routes
These routes are publicly reachable but are not intended to rank in search.

- /login
- /faq
- /troubleshooting
- /status
- /delete-account

Rules:
- noindex in metadata
- canonical tag still points to the exact utility route
- excluded from sitemap.xml
- disallowed in robots.txt
- protected with X-Robots-Tag headers on Vercel

Reasoning:
- /login is an entry utility, not a discovery page
- the remaining routes are support or account utilities that should remain available but should not become SEO targets

### 3. Protected application routes
These routes represent authenticated product surfaces and must never be indexable.

- /today
- /history
- /quick-log
- /insights
- /more
- /templates
- /profile
- /premium
- /notifications
- /projection-simulator
- /meals

Rules:
- noindex, nofollow, noarchive in metadata
- no canonical tag emitted
- no Open Graph or Twitter metadata emitted
- excluded from sitemap.xml
- disallowed in robots.txt
- protected with X-Robots-Tag headers on Vercel

## Canonical routing behavior

### Logged-out behavior
- / is the canonical public entry route
- public routes such as /about and /support remain directly accessible
- trailing slash public aliases such as /about/ are normalized to /about using replaceState to avoid duplicate URL representations
- unknown logged-out paths resolve to / using replaceState

### Logged-in behavior
- / acts as a resolver only
- when an authenticated user lands on /, the app immediately resolves to the correct authenticated route, normally /today
- /login also behaves as a resolver when the user is already authenticated and is immediately replaced by the authenticated app route
- authenticated navigation must preserve push behavior for user-driven route changes and use replace only for canonical correction or resolver cleanup

## Metadata rules

Public canonical pages must provide:
- unique title
- unique meta description
- canonical URL
- robots directive
- Open Graph title, description, type, url, site_name
- Twitter card, title, description

Public utility routes must provide:
- unique title
- unique description
- canonical URL
- noindex robots directive
- no Open Graph or Twitter metadata

Protected routes must provide:
- route-specific title for browser context
- default internal description only
- noindex, nofollow, noarchive robots directive
- no canonical tag
- no social tags

Unknown or fallback routes must provide:
- noindex, nofollow robots directive
- no canonical tag
- no Open Graph or Twitter metadata
- immediate resolver cleanup back to canonical public entry for logged-out users

## Source-of-truth design

Single source of truth file:
- src/app/seo/routeManifest.js

This manifest drives:
- public route mapping
- metadata resolution
- robots.txt generation
- sitemap.xml generation
- SEO validation rules
- Vercel noindex header expectations

## Build and validation workflow

Build pipeline steps:
1. Generate robots.txt and sitemap.xml from the SEO route manifest
2. Build the Vite application
3. Validate metadata uniqueness, sitemap coverage, robots exclusions, and Vercel noindex headers

Related scripts:
- npm run seo:generate
- npm run seo:validate

## Future extension notes

This foundation is designed to absorb future public routes such as:
- /features
- /pricing

To add a future public growth page, engineering should:
1. add the route to the SEO route manifest
2. classify it as canonical public or utility
3. provide title, description, changefreq, and priority
4. wire the page into the router
5. allow the build pipeline to regenerate robots.txt and sitemap.xml automatically
