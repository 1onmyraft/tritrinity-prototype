import puppeteer from "puppeteer-core";
// Needs `node tests/e2e/csp-serve.mjs dist` running on :4323.
const exe = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
const violations = [];
await page.evaluateOnNewDocument(() => document.addEventListener("securitypolicyviolation", (e) => console.log("CSP", e.violatedDirective, e.blockedURI, e.sample)));
page.on("console", (m) => m.text().startsWith("CSP") && violations.push(page.url() + " " + m.text()));
for (const theme of ["techno", "nature"]) {
  await page.goto("http://localhost:4323/", { waitUntil: "networkidle0" });
  await page.evaluate((t) => { localStorage.setItem("ttb-theme", t); localStorage.setItem("ttb-age-confirmed", "1"); localStorage.setItem("ttb-cart", '[{"variantId":"kanna-cartridge-plain","qty":1}]'); }, theme);
  for (const p of ["/", "/shop", "/products/kanna-disposable", "/cart", "/learn", "/lab-reports", "/faq", "/about", "/contact", "/policies/privacy", "/nope"]) {
    await page.goto("http://localhost:4323" + p, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 400));
  }
  const smoke = await page.goto("http://localhost:4323/", { waitUntil: "networkidle0" }).then(() => new Promise((r) => setTimeout(r, 1500))).then(() => page.$eval(".hero", (h) => h.dataset.smoke));
  const theme2 = await page.$eval("html", (h) => h.dataset.theme);
  console.log(theme, "smoke:", smoke, "applied theme:", theme2);
}
console.log(violations.length ? violations.join("\n") : "✓ no CSP violations");
await browser.close();
