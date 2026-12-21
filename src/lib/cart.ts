// Browser-only cart kept in localStorage. Prices are never stored: they are
// looked up from the catalog, and the checkout provider charges its own price.
import { findVariant } from "../data/catalog";

export interface CartLine {
  variantId: string;
  qty: number;
}

const KEY = "ttb-cart";
export const MAX_QTY = 10;
export const CART_EVENT = "ttb:cart";

export function readCart(): CartLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    // Drop lines for products that were removed or renamed since the visit.
    return raw
      .filter(
        (l): l is CartLine =>
          typeof l?.variantId === "string" && Number.isInteger(l?.qty) && l.qty > 0 && !!findVariant(l.variantId),
      )
      .map((l) => ({ variantId: l.variantId, qty: Math.min(l.qty, MAX_QTY) }));
  } catch {
    return [];
  }
}

function write(lines: CartLine[]): void {
  localStorage.setItem(KEY, JSON.stringify(lines));
  window.dispatchEvent(new CustomEvent(CART_EVENT));
}

export function setQty(variantId: string, qty: number): void {
  const clamped = Math.min(Math.max(Math.trunc(qty), 0), MAX_QTY);
  const lines = readCart().filter((l) => l.variantId !== variantId);
  write(clamped ? [...lines, { variantId, qty: clamped }] : lines);
}

export function addToCart(variantId: string, qty: number): void {
  const current = readCart().find((l) => l.variantId === variantId)?.qty ?? 0;
  setQty(variantId, current + qty);
}

export function clearCart(): void {
  write([]);
}

export function cartCount(): number {
  return readCart().reduce((n, l) => n + l.qty, 0);
}
