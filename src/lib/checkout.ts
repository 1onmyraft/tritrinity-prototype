import { site, type Checkout } from "../site.config";
import { findVariant, formatPrice } from "../data/catalog";
import type { CartLine } from "./cart";

/** Where the Checkout button goes, or null when checkout isn't connected. */
export function checkoutHref(lines: CartLine[], checkout: Checkout = site.checkout): string | null {
  if (!lines.length) return null;
  switch (checkout.provider) {
    case "none":
      return null;
    case "shopify": {
      // Shopify cart permalink: https://shopify.dev/docs/apps/build/checkout/create-cart-permalinks
      const items = lines.map((l) => `${findVariant(l.variantId)!.variant.shopifyVariantId}:${l.qty}`);
      return `https://${checkout.storeDomain}/cart/${items.join(",")}`;
    }
    case "email": {
      const rows = lines.map((l) => {
        const { product, variant } = findVariant(l.variantId)!;
        return `${l.qty} × ${product.name} (${variant.label}) — ${formatPrice(variant.price * l.qty)}`;
      });
      const body = `Hi, I'd like to order:\n\n${rows.join("\n")}\n\nShipping address:\n\nI confirm I am ${site.minimumAge} or older.`;
      const params = new URLSearchParams({ subject: `Order request — ${site.name}`, body });
      // URLSearchParams encodes spaces as "+", which mail apps show literally.
      return `mailto:${checkout.address}?${params.toString().replaceAll("+", "%20")}`;
    }
    default: {
      const unhandled: never = checkout;
      throw new Error(`Unknown checkout provider: ${JSON.stringify(unhandled)}`);
    }
  }
}
