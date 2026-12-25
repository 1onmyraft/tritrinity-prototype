# TriTrinity storefront prototype

A complete storefront for TriTrinityBotanicals: smoke intro, shop, product pages, cart, checkout handoff, lab reports, plant guides, FAQ, policies, age gate. Two looks share one codebase: **Techno** (black, default) and **Nature** (lily violet). The strip at the top of every page switches between them while `prototype: true`.

It's a static site. No server, no database, nothing to keep running. Hosting is free.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # writes the finished site to dist/
npm run check     # type check
npm test          # checkout + pricing tests
npm run test:e2e  # browser run-through + accessibility; needs `npm run preview -- --port 4322` running
npm run deploy    # publishes to https://1onmyraft.github.io/tritrinity-prototype/
```

## Going live, in order

1. **Pick a look.** In `src/site.config.ts` set `theme: "techno"` or `"nature"`, then `prototype: false`. That removes the sample-data strip and the switcher.
2. **Real products.** Edit `src/data/catalog.ts`. Each product lists its price (in cents), puffs, ingredients, specs, how-to-use steps and lab report. Prices per 100 puffs, 3-pack savings, the sitemap and search-engine data all update from this one file.
3. **Real photos.** Drop full-size originals into `src/assets/photos/` with the same filenames. Astro converts them to WebP at the right sizes. Product devices are line drawings until product photos exist.
4. **Domain.** Set `url` in `src/site.config.ts`. Point the domain at the host (step 7).
5. **Contact.** Fill in `contact.email` and `contact.instagram`. For a contact form, create a free form on Formspree and paste its URL into `contact.formAction`.
6. **Checkout.** Set `checkout` in `src/site.config.ts`:
   - `{ provider: "shopify", storeDomain: "tritrinity.myshopify.com" }`: Create each product in Shopify, copy each variant's numeric ID into `shopifyVariantId` in `catalog.ts`. The Checkout button opens Shopify checkout with the cart filled in, and Shopify handles payment, tax, order emails and shipping labels. The build fails with a clear message if a variant is missing its ID.
   - `{ provider: "email", address: "orders@..." }`: no payment processor yet. Checkout opens an email with the order written out.
   Vapes and kanna need a payment processor that accepts them (a high-risk merchant account). See `LAUNCH.md` in the recreation repo.
7. **Host it.** Push this folder to GitHub, then connect it on Netlify or Cloudflare Pages (build command `npm run build`, output `dist`). `public/_headers` sets security headers on both.
8. **Emails (optional).** Paste a Klaviyo/Mailchimp/Buttondown form URL into `newsletterAction`. That turns on the restock signup on the home page and the "email me when it's back" form on sold-out products.
9. **Reviews (once there are customers).** Install Judge.me in Shopify and copy each product's average and count into `rating`. Never type ratings by hand.
10. **Policies.** `src/pages/policies/[slug].astro` holds starting templates. Have a lawyer review them.

## Where things live

| File | What |
|---|---|
| `src/site.config.ts` | Every setting: theme, checkout, shipping, contact, age |
| `src/data/catalog.ts` | Collections and products (single source for every price and fact) |
| `src/data/photos.ts` | Which photo goes where, with alt text |
| `src/pages/learn.astro` | Plant guides, each fact linked to its source |
| `src/scripts/smoke.ts` | The WebGL smoke intro |
| `src/styles/global.css` | Both themes (top of file) and all styles |
| `tests/` | Checkout link and price math tests |

`PRODUCT.md`, `DESIGN.md`, `COMPARISON.md` and `AUDIT.md` explain the product, the design system, how it compares to other kanna shops, and the final audit.
