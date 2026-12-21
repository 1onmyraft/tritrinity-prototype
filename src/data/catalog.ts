import { site } from "../site.config";

export type CollectionSlug = "kanna" | "blue-water-lily" | "passionflower";

export interface Collection {
  slug: CollectionSlug;
  name: string;
  latin: string;
  blurb: string;
  /** Shown on every product page in this collection. */
  caution?: string;
}

export interface Variant {
  /** Stable id used in the cart. Never change it once orders exist. */
  id: string;
  label: string;
  /** Devices in this variant (3 for a 3-pack). */
  units: number;
  /** US cents for the whole variant. */
  price: number;
  inStock: boolean;
  /** Numeric variant id from Shopify admin (Products → variant → URL). Needed for Shopify checkout. */
  shopifyVariantId?: string;
}

export type LabReport = { status: "pending" } | { status: "ready"; url: string; batch: string; tested: string };

export interface Product {
  slug: string;
  name: string;
  collection: CollectionSlug;
  form: "disposable" | "cartridge";
  capacityMl: number;
  /** Estimated puffs per device. */
  puffs: number;
  nicotineFree: boolean;
  /** Alkaloid content from the current lab report, e.g. "4.1% total alkaloids". null until the report is in. */
  alkaloids: string | null;
  summary: string;
  ingredients: string[];
  specs: [label: string, value: string][];
  howToUse: string[];
  variants: Variant[];
  labReport: LabReport;
  /** From the review app once reviews exist. Never typed in by hand. */
  rating?: { average: number; count: number };
}

export const collections: Collection[] = [
  {
    slug: "kanna",
    name: "Kanna",
    latin: "Sceletium tortuosum",
    blurb:
      "A succulent from the Cape Provinces of South Africa. San and Khoi peoples have chewed it for centuries; the first written record is from 1662.",
    caution:
      "Kanna acts on serotonin. Don't combine it with antidepressants (SSRIs, SNRIs, MAOIs) or other serotonergic drugs.",
  },
  {
    slug: "blue-water-lily",
    name: "Blue Water Lily",
    latin: "Nymphaea caerulea",
    blurb:
      "The blue lotus of Egyptian art, found in pharaohs' tombs. Pale violet petals, a gold center, and the flower this shop started from.",
  },
  {
    slug: "passionflower",
    name: "Passionflower",
    latin: "Passiflora incarnata",
    blurb: "Maypop: a climbing vine that grows wild across the southern United States, with flowers built in rings.",
  },
];

// Sample products: names, prices and specs are placeholders until Russ confirms them.
export const products: Product[] = [
  {
    slug: "kanna-disposable",
    name: "Kanna Disposable",
    collection: "kanna",
    form: "disposable",
    capacityMl: 1,
    puffs: 300,
    nicotineFree: true,
    alkaloids: null,
    summary: "Kanna extract in a rechargeable all-in-one device. Nothing to fill, nothing else to buy.",
    ingredients: ["Kanna (Sceletium tortuosum) extract"],
    specs: [
      ["Capacity", "1.0 mL"],
      ["Puffs", "≈300"],
      ["Device", "All-in-one, draw-activated"],
      ["Charging", "USB-C"],
    ],
    howToUse: [
      "Take one slow puff. The device turns on when you draw.",
      "Wait 15 minutes before taking more. Start with one or two puffs the first time.",
      "When the light blinks, charge it with any USB-C cable.",
    ],
    variants: [
      { id: "kanna-disposable-plain", label: "Unflavored", units: 1, price: 3400, inStock: true },
      { id: "kanna-disposable-mint", label: "Mint", units: 1, price: 3400, inStock: true },
      { id: "kanna-disposable-3pack", label: "3-pack, unflavored", units: 3, price: 8700, inStock: true },
    ],
    labReport: { status: "pending" },
  },
  {
    slug: "kanna-cartridge",
    name: "Kanna Cartridge",
    collection: "kanna",
    form: "cartridge",
    capacityMl: 0.5,
    puffs: 150,
    nicotineFree: true,
    alkaloids: null,
    summary: "A half-milliliter cartridge for any standard 510-thread battery.",
    ingredients: ["Kanna (Sceletium tortuosum) extract"],
    specs: [
      ["Capacity", "0.5 mL"],
      ["Puffs", "≈150"],
      ["Thread", "510"],
      ["Battery", "Not included"],
    ],
    howToUse: [
      "Screw it onto a 510-thread battery, finger tight.",
      "Use the lowest voltage setting. Take one slow puff.",
      "Wait 15 minutes before taking more.",
    ],
    variants: [{ id: "kanna-cartridge-plain", label: "Unflavored", units: 1, price: 2800, inStock: true }],
    labReport: { status: "pending" },
  },
  {
    slug: "blue-water-lily-disposable",
    name: "Blue Water Lily Disposable",
    collection: "blue-water-lily",
    form: "disposable",
    capacityMl: 1,
    puffs: 300,
    nicotineFree: true,
    alkaloids: null,
    summary: "Blue water lily extract in the same rechargeable device as the kanna line.",
    ingredients: ["Blue water lily (Nymphaea caerulea) extract"],
    specs: [
      ["Capacity", "1.0 mL"],
      ["Puffs", "≈300"],
      ["Device", "All-in-one, draw-activated"],
      ["Charging", "USB-C"],
    ],
    howToUse: [
      "Take one slow puff. The device turns on when you draw.",
      "Wait 15 minutes before taking more.",
      "When the light blinks, charge it with any USB-C cable.",
    ],
    variants: [{ id: "bwl-disposable-plain", label: "Unflavored", units: 1, price: 3200, inStock: false }],
    labReport: { status: "pending" },
  },
];

// Fail the build, not the customer, when Shopify checkout is on but a variant can't be bought there.
if (site.checkout.provider === "shopify") {
  const missing = products.flatMap((p) => p.variants.filter((v) => !v.shopifyVariantId).map((v) => v.id));
  if (missing.length) {
    throw new Error(`Shopify checkout needs shopifyVariantId on: ${missing.join(", ")}`);
  }
}

export function collectionBySlug(slug: CollectionSlug): Collection {
  return collections.find((c) => c.slug === slug)!;
}

export function findVariant(id: string): { product: Product; variant: Variant } | undefined {
  for (const product of products) {
    const variant = product.variants.find((v) => v.id === id);
    if (variant) return { product, variant };
  }
  return undefined;
}

/** Cheapest price per single device you can actually buy, in cents. */
export function fromPrice(product: Product): number {
  const available = product.variants.filter((v) => v.inStock);
  return Math.min(...(available.length ? available : product.variants).map((v) => v.price / v.units));
}

/** Cents per 100 puffs: the number that compares a cartridge to a disposable to a 3-pack. */
export function per100Puffs(product: Product, variant: Variant): number {
  return (variant.price / (variant.units * product.puffs)) * 100;
}

/** Percent saved per device against the single-device price, or 0. */
export function packSaving(product: Product, variant: Variant): number {
  const single = Math.min(...product.variants.filter((v) => v.units === 1).map((v) => v.price));
  if (variant.units === 1 || !Number.isFinite(single)) return 0;
  return Math.max(Math.round((1 - variant.price / variant.units / single) * 100), 0);
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(cents: number): string {
  return usd.format(cents / 100);
}
