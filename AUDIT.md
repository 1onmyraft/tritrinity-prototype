# Audit

Run December 21, 2026 against the production build (`npm run build`, served from `dist/`).

## Results

| Check | Result |
|---|---|
| Type check (`npm run check`) | 0 errors, 0 warnings |
| Unit tests (`npm test`): checkout links, pricing | 7/7 pass |
| End-to-end, headless Chrome: age gate, variant switch, add to cart, cart math, free-shipping meter, remove, empty state, corrupt storage, sold-out | 13/13 pass |
| Pages in sitemap that load | 14/14; 0 broken internal links; unknown URL returns 404 |
| axe (WCAG 2.2 AA + best practice), 16 pages × 2 variants | 0 violations |
| Lighthouse (mobile): home, product, shop, about, learn | 100 in all four categories on all five. LCP 0.8–1.9 s, blocking time 0–50 ms, 152–294 KiB |
| Lighthouse (mobile): cart | Performance 98, Accessibility 100, Best practices 100, SEO 63 on purpose (robots.txt keeps carts out of search) |
| Strict Content Security Policy (no inline styles, one hashed inline script) | 0 violations across 11 pages × 2 variants; smoke and variant switch still work |
| Impeccable anti-pattern detector | 0 findings (after replacing Geist, flagged as overused) |
| Horizontal overflow at 390px and 1280px | None |

## Found and fixed during the audit

| Issue | Fix |
|---|---|
| `hidden` lost to component `display` rules: the cart showed every variant and the Checkout button showed while checkout was off | Global `[hidden] { display: none !important }`; e2e now checks real visibility |
| A saved cart could exceed the 10-per-item cap | Quantities clamp on read |
| "From" price could quote a sold-out variant | Uses in-stock variants first |
| A product with only multipacks would claim "Save 100%" | No saving shown without a single to compare |
| Blocked browser storage skipped the age gate | Storage errors now show the gate |
| Reduced motion left the wordmark invisible after the age gate | Settled frame renders the finished reveal |
| WebGL context loss froze a blank hero | Falls back to the HTML wordmark |
| Smoke cost 790–1,030 ms of main-thread time under Lighthouse's throttling | Starts when idle, 4-octave noise, drops resolution on slow GPUs: 0–50 ms |
| Photos shipped as full JPEGs | Astro converts to WebP at two sizes |
| CSP allowed any inline script and style | Hash for the one prototype script, no inline styles |
| Prototype notice outside a landmark (axe) | Now an `aside` |
| Unsourced or unconfirmed claims ("ships charged", "Russ grows them", "no nicotine" answer) | Removed; remaining sample facts are labeled by the prototype strip |
| Citation pointed at the wrong DOI | Corrected to 10.1016/j.jep.2021.114711 via Crossref |

## Not checked

1. Real phones. Captures used headless Chrome at 390px and 1280px; the smoke's adaptive resolution is untested on a low-end Android GPU.
2. Safari and Firefox. Canvas `fontStretch` (used to widen the techno wordmark) falls back to normal width where unsupported.
3. Live checkout. Neither Shopify nor the email path ran against a real store or mail client; the links they build are unit-tested.
4. Legal review of the policy templates, age verification method, and state shipping rules.
