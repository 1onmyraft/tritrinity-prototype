// Every setting Russ needs to change lives in this file.

export type Theme = "techno" | "nature";

/**
 * Where the Checkout button sends the cart.
 * - "none": the cart works, checkout explains it isn't connected yet.
 * - "shopify": opens Shopify checkout with the cart filled in. Every variant in
 *   src/data/catalog.ts needs its `shopifyVariantId`.
 * - "email": opens an email to `address` with the order written out.
 */
export type Checkout =
  | { provider: "none" }
  | { provider: "shopify"; storeDomain: string }
  | { provider: "email"; address: string };

export const site = {
  name: "TriTrinityBotanicals",
  wordmark: "TriTrinity",
  description: "Kanna and blue water lily vapes, made in small batches.",
  /** Full URL once there's a domain. Used for the sitemap and share previews. */
  url: "https://tritrinitybotanicals.com",

  theme: "techno" as Theme,
  /** Shows the "sample data" strip with the Techno/Nature switch. Turn off at launch. */
  prototype: true,

  minimumAge: 21,
  legalName: "TriTrinityBotanicals",

  checkout: { provider: "none" } as Checkout,

  shipping: {
    processingTime: "1–2 business days",
    /** Free shipping at or above this subtotal, in US cents. 0 turns it off. */
    freeOver: 7500,
    /** Two-letter codes for states you won't ship to. Shown on the cart and shipping policy. */
    restrictedStates: [] as string[],
  },

  contact: {
    email: "",
    instagram: "", // full URL
    /** Form endpoint from Formspree, Basin, etc. The contact form only shows once this is set. */
    formAction: "",
  },

  /** Signup form endpoint from Klaviyo, Mailchimp, Buttondown… Hidden until set. */
  newsletterAction: "",
};
