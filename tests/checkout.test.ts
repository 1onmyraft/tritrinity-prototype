// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkoutHref } from "../src/lib/checkout";
import { fromPrice, per100Puffs, packSaving, products, type Product } from "../src/data/catalog";

const lines = [
  { variantId: "kanna-disposable-mint", qty: 2 },
  { variantId: "kanna-cartridge-plain", qty: 1 },
];

test("empty cart never checks out", () => {
  assert.equal(checkoutHref([], { provider: "email", address: "a@b.co" }), null);
});

test("no provider means no checkout link", () => {
  assert.equal(checkoutHref(lines, { provider: "none" }), null);
});

test("shopify builds a cart permalink from variant ids and quantities", () => {
  const disposable = products[0].variants[1];
  const cartridge = products[1].variants[0];
  disposable.shopifyVariantId = "111";
  cartridge.shopifyVariantId = "222";
  assert.equal(checkoutHref(lines, { provider: "shopify", storeDomain: "shop.example" }), "https://shop.example/cart/111:2,222:1");
});

test("email writes the order out with totals and no plus signs", () => {
  const href = checkoutHref(lines, { provider: "email", address: "orders@example.com" })!;
  assert.ok(href.startsWith("mailto:orders@example.com?"));
  const body = decodeURIComponent(href.split("body=")[1]);
  assert.match(body, /2 × Kanna Disposable \(Mint\) — \$68\.00/);
  assert.match(body, /1 × Kanna Cartridge \(Unflavored\) — \$28\.00/);
  assert.ok(!href.includes("+"));
});

test("'from' price ignores sold-out variants unless everything is sold out", () => {
  const base = products[0];
  const product: Product = {
    ...base,
    variants: [
      { id: "a", label: "A", units: 1, price: 1000, inStock: false },
      { id: "b", label: "B", units: 1, price: 3000, inStock: true },
    ],
  };
  assert.equal(fromPrice(product), 3000);
  product.variants[1].inStock = false;
  assert.equal(fromPrice(product), 1000);
});

test("a pack with no single to compare against claims no saving", () => {
  const product: Product = { ...products[0], variants: [{ id: "p", label: "3-pack", units: 3, price: 9000, inStock: true }] };
  assert.equal(packSaving(product, product.variants[0]), 0);
});

test("3-pack price math", () => {
  const [product] = products;
  const pack = product.variants.find((v) => v.units === 3)!;
  assert.equal(packSaving(product, pack), 15);
  assert.equal(Math.round(per100Puffs(product, pack)), 967);
  assert.equal(packSaving(product, product.variants[0]), 0);
});
