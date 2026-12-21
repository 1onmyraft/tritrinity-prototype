# How this compares to other kanna shops

Checked December 21, 2026. Sources: pages read from each site, plus Lighthouse (mobile, default throttling) run the same night. Kanna Vape Co (kannavape.co) returned HTTP 402 and is left out of the scores.

| Shop | What was read |
|---|---|
| Amentara | Home, kanna collection, a kanna product page |
| Harmony Acres | Amanita collection, a tincture page, lab reports page (Russ's reference) |
| Healing Herbals | Home (product pages returned 404) |
| Cannabude | Kanna vape collection and product page |
| Kannastar | Blue lotus vape product page |

## Scores

0 = missing, 1 = partly there, 2 = done well. "Ours" scores the prototype as built; ★ marks a score that only rises once Russ supplies something real (see the last section).

### Informative

| | Amentara | Harmony | Healing Herbals | Cannabude | Kannastar | **Ours** |
|---|---|---|---|---|---|---|
| Hardware specs (capacity, puffs, charging) | 0 | 0 | 1 | 1 | 0 | **2** |
| Value math (price per 100 puffs, pack savings) | 1 | 1 | 1 | 1 | 0 | **2** |
| Full ingredient list on the page | 1 | 1 | 1 | 1 | 0 | **2** |
| Potency (alkaloid %) | 0 | 0 | 2 | 0 | 0 | **1★** |
| Lab report linked per product | 1 | 1 | 1 | 0 | 0 | **1★** |
| How to use | 2 | 1 | 1 | 0 | 1 | **2** |
| Drug interactions stated | 0 | 0 | 0 | 0 | 0 | **2** |
| Plant guides with linked sources | 1 | 1 | 1 | 1 | 0 | **2** |
| Shipping, returns, age rules in plain words | 1 | 2 | 1 | 2 | 0 | **2** |
| Data consistency (one price everywhere) | 2 | 2 | 2 | 2 | 0 | **2** |

### Persuasive

| | Amentara | Harmony | Healing Herbals | Cannabude | Kannastar | **Ours** |
|---|---|---|---|---|---|---|
| First screen says what, how much, where to click | 1 | 1 | 1 | 2 | 1 | **2** |
| Offer (bundles, free-shipping threshold, meter in cart) | 2 | 1 | 1 | 2 | 1 | **2** |
| Distinctive look | 1 | 1 | 1 | 1 | 1 | **2** |
| Speed (Lighthouse performance) | 37 | 47 | 48 | 39 | 59 | **100** |
| Accessibility (Lighthouse) | 89 | 94 | 89 | 94 | 88 | **100** |
| Page weight | 4.9 MB | 4.7 MB | 13.3 MB | 5.4 MB | 2.3 MB | **0.25 MB** |
| Checkout that works | 0 (payment outage banner) | 1 (recovering from one) | not tested | not tested | not tested | **0★** |
| Reviews with counts | 1 (2 reviews) | 2 (50) | 2 | 2 (136) | 0 | **0★** |
| Track record (years, orders, founder) | 1 | 2 (since 2016) | 2 (30,000 orders) | 2 | 0 | **1★** |
| No risky health claims | 1 | 0 ("Lyme disease" menu) | 1 | 2 | 1 | **2** |

## Where it wins

1. States the kanna–antidepressant interaction on the product page. None of the competitor pages we could read did (some tabs were cut off, so this is not proven for every page).
2. Turns price into price per 100 puffs, so a cartridge, a disposable and a 3-pack compare at a glance. None of the five did.
3. 9–54× lighter pages and a 100 Lighthouse performance score, against 37–59. On a phone that's the difference between seeing products in under a second and waiting 4–20 seconds (their measured LCP: 4.4–20.6 s; ours 0.8 s).
4. Every fact lives in one file (`src/data/catalog.ts`), so the price on the home page, product page, cart, search results and checkout can't disagree. Kannastar's page shows €25.90 while its search data says €34.90.

## Where it can't win yet ★

These need real-world inputs; nothing in the code is missing.

1. **Reviews.** The rating display and search markup are built and turn on when `rating` is set from a review app. Inventing reviews would be fraud.
2. **Working checkout.** Needs a payment processor that accepts vapes and kanna. One line in `site.config.ts` switches to Shopify once it exists.
3. **Lab reports and alkaloid %.** Every product page and the lab reports page have the slot; they show "Pending" until a batch is tested.
4. **Track record.** Comes with time. The real garden photos and the direct-contact line on each product page carry trust until then.
