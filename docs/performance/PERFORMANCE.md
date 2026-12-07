# Part II – Performance Optimization

Measured with **Google Lighthouse 13** using its default mobile setting (simulated slow 4G and a slower CPU).
The production build was served by Express (`NODE_ENV=production node server.js`).
"Before" was measured on the same production setup before any optimizations. "After" was re-measured on the final Assignment 4 build (JSON-file database, no MongoDB).
The full reports are in this folder: open `before-*.html` and `after-*.html` in a browser.

## Results

| Page | Performance | Accessibility | Best Practices | SEO | LCP | Page weight |
|---|---|---|---|---|---|---|
| Home – before | 99 | 100 | 100 | 90 | 0.9 s | 322 KiB |
| Home – **after** | **100** | 100 | 100 | **100** | **0.8 s** | **98 KiB** |
| About – before | 92 | 100 | 100 | 91 | 3.4 s | 496 KiB |
| About – **after** | **100** | 100 | 100 | **100** | **1.8 s** | **151 KiB** |
| Projects – before | 100 | 94 | 100 | 90 | 0.9 s | 323 KiB |
| Projects – **after** | 100 | **100** | 100 | **100** | **0.8 s** | **99 KiB** |
| Education – after | 100 | 100 | 100 | 100 | 0.8 s | 99 KiB |
| Contact – after | 100 | 100 | 100 | 100 | 0.8 s | 98 KiB |

(LCP = Largest Contentful Paint: how long until the main content is visible.)

## What was changed

| Problem Lighthouse found | Fix | File |
|---|---|---|
| Files sent uncompressed | Added `compression` middleware (gzip). Main JS went from 288 KB to about 89 KB over the network. | `server/express.js` |
| No browser caching | Hashed files in `/assets` are cached for 1 year. `index.html` is never cached, so new deploys show up right away. | `server/express.js` |
| Profile photo too large (941×1672 JPG, 177 KB) | Resized to 700 px WebP (53 KB). Added `width`/`height` so the page doesn't jump while loading, and `fetchPriority="high"` because it is the main image. | `client/src/assets/profile.webp`, `client/src/pages/About.jsx` |
| Unused JavaScript on first load | Sign In, Sign Up and Admin pages are code-split with `React.lazy` + `Suspense`, so visitors don't download them. | `client/src/App.jsx` |
| No meta description (SEO) | Added a descriptive `<title>` and `<meta name="description">`. | `client/index.html` |
| Low text contrast (accessibility) | "Project Preview" text color changed from `#64748b` to `#94a3b8`. | `client/src/App.css` |

## A trade-off I tested and rejected

First I lazy-loaded **every** page. The first download got smaller, but LCP on Projects got worse (0.9 s → 2.2 s), because the browser had to fetch the page's code in a second step.
The portfolio pages are tiny (2–5 KB each), so they are now loaded normally. Only the account and admin pages are split off.

## How to re-run the audit yourself

1. `cd client && npm run build && cd ..`
2. `NODE_ENV=production node server.js`
3. In Chrome, open `http://localhost:3000`, then DevTools → **Lighthouse** → Analyze page load. You can also run it on the deployed URL.
