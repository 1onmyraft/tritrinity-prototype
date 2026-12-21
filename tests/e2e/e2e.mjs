import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

// Needs `npm run preview -- --port 4322` running. CHROME_PATH points at any Chrome/Chromium.
const exe = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = "http://localhost:4322";
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--use-angle=metal", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.setViewport({ width: 1280, height: 860 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const step = (name) => console.log("✓", name);

// 1. First visit: age gate open, Escape doesn't close it, hero smoke waits.
await page.goto(BASE + "/", { waitUntil: "networkidle0" });
assert.equal(await page.$eval("#age-gate", (d) => d.open), true);
await page.keyboard.press("Escape");
assert.equal(await page.$eval("#age-gate", (d) => d.open), true);
step("age gate opens on first visit and ignores Escape");
await page.click("#age-confirm");
assert.equal(await page.$eval("#age-gate", (d) => d.open), false);
await sleep(300);
assert.equal(await page.$eval(".hero", (h) => h.dataset.smoke), "on");
step("confirming closes the gate; smoke is running");
await page.reload({ waitUntil: "networkidle0" });
assert.equal(await page.$eval("#age-gate", (d) => d.open), false);
step("gate stays closed after confirming");

// 2. Theme switch persists across pages.
await page.click('[data-theme-choice="nature"]');
assert.equal(await page.$eval("html", (h) => h.dataset.theme), "nature");
await page.goto(BASE + "/shop", { waitUntil: "networkidle0" });
assert.equal(await page.$eval("html", (h) => h.dataset.theme), "nature");
await page.click('[data-theme-choice="techno"]');
step("variant switch applies and persists");

// 3. Product: variant changes price and per-puff; add 2 of the 3-pack.
await page.goto(BASE + "/products/kanna-disposable", { waitUntil: "networkidle0" });
await page.click('input[value="kanna-disposable-3pack"]');
assert.equal(await page.$eval("[data-price]", (e) => e.textContent.trim()), "$87.00");
assert.match(await page.$eval("[data-per-puff]", (e) => e.textContent), /\$9\.67 per 100 puffs/);
await page.click('[data-step="1"]');
assert.equal(await page.$eval("[data-qty]", (e) => e.textContent), "2");
await page.click("button[type=submit]");
assert.match(await page.$eval("[data-status]", (e) => e.textContent), /Added 2/);
assert.equal(await page.$eval("[data-cart-count]", (e) => e.textContent), "2");
step("variant pricing, quantity, add to cart, header count");

// Sold-out product can't be added.
await page.goto(BASE + "/products/blue-water-lily-disposable", { waitUntil: "networkidle0" });
assert.equal(await page.$eval("button[type=submit]", (b) => b.disabled), true);
step("sold-out product is not purchasable");

// 4. Cart: subtotal, free-shipping meter, qty change, remove, empty state.
await page.goto(BASE + "/products/kanna-cartridge", { waitUntil: "networkidle0" });
await page.click("button[type=submit]");
await page.goto(BASE + "/cart", { waitUntil: "networkidle0" });
const visible = await page.$$eval("[data-variant-id]", (rows) => rows.filter((r) => r.offsetParent !== null).map((r) => r.dataset.variantId));
assert.deepEqual(visible.sort(), ["kanna-cartridge-plain", "kanna-disposable-3pack"]);
assert.equal(await page.$eval("[data-subtotal]", (e) => e.textContent), "$202.00");
assert.match(await page.$eval("[data-free-ship-text]", (e) => e.textContent), /Free shipping on this order/);
assert.equal(await page.$eval("[data-not-connected]", (e) => e.offsetParent === null), false);
assert.equal(await page.$eval("[data-checkout]", (e) => e.offsetParent === null), true);
step("cart lines, subtotal $202.00, free shipping reached, checkout-not-connected note");
await page.click('[data-variant-id="kanna-disposable-3pack"] [data-remove]');
assert.equal(await page.$eval("[data-subtotal]", (e) => e.textContent), "$28.00");
assert.match(await page.$eval("[data-free-ship-text]", (e) => e.textContent), /\$47\.00 away/);
await page.click('[data-variant-id="kanna-cartridge-plain"] [data-step="1"]');
assert.equal(await page.$eval("[data-subtotal]", (e) => e.textContent), "$56.00");
step("remove line, meter shows $47.00 away, quantity step updates subtotal");
await page.click('[data-variant-id="kanna-cartridge-plain"] [data-remove]');
assert.equal(await page.$eval("[data-empty]", (e) => e.offsetParent === null), false);
assert.equal(await page.$eval("[data-summary]", (e) => e.offsetParent === null), true);
assert.equal(await page.$eval("[data-cart-count]", (e) => e.offsetParent === null), true);
step("empty cart state and hidden badge");

// 5. Tampered storage doesn't break the cart.
await page.evaluate(() => localStorage.setItem("ttb-cart", '[{"variantId":"gone","qty":3},{"variantId":"kanna-cartridge-plain","qty":-4},"x"]'));
await page.reload({ waitUntil: "networkidle0" });
assert.equal(await page.$eval("[data-empty]", (e) => e.offsetParent === null), false);
await page.evaluate(() => localStorage.setItem("ttb-cart", "{not json"));
await page.reload({ waitUntil: "networkidle0" });
assert.equal(await page.$eval("[data-empty]", (e) => e.offsetParent === null), false);
step("corrupt or stale cart data is ignored");

// 6. Every page and link resolves.
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
const paths = [...sitemap.matchAll(/<loc>[^<]*?(\/[^<]*)<\/loc>/g)].map((m) => new URL(m[1], BASE).pathname);
const broken = [];
for (const path of new Set(paths)) {
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  const links = await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href").split("#")[0]));
  for (const href of new Set(links)) {
    const res = await fetch(BASE + href);
    if (!res.ok) broken.push(`${path} -> ${href} ${res.status}`);
  }
}
assert.deepEqual(broken, []);
step(`${new Set(paths).size} sitemap pages load; no broken internal links`);
assert.equal((await fetch(BASE + "/nope")).status, 404);
step("unknown path returns 404");

// 7. Accessibility (axe) on every page in both variants.
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const violations = [];
for (const theme of ["techno", "nature"]) {
  await page.evaluate((t) => localStorage.setItem("ttb-theme", t), theme);
  for (const path of [...new Set(paths), "/cart", "/404"]) {
    await page.goto(BASE + path, { waitUntil: "networkidle0" });
    await page.addScriptTag({ content: axe });
    const result = await page.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }));
    for (const v of result.violations) violations.push(`${theme} ${path}: ${v.id} (${v.impact}) ${v.nodes.length}× ${v.nodes[0].target.join(" ")}`);
  }
}
console.log(violations.length ? "AXE\n" + violations.join("\n") : "✓ axe: 0 violations on every page in both variants");
if (errors.length) console.log("PAGE ERRORS", errors);
await browser.close();
