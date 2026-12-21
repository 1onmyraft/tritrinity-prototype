// Usage: node shoot.mjs <outdir> <spec...>   spec = path@theme@width[@full]
import puppeteer from "puppeteer-core";
const exe = `${process.env.HOME}/.omp/puppeteer/chrome/mac_arm-157.0.8103.78/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const [outdir, ...specs] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--use-angle=metal", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
for (const spec of specs) {
  const [path, theme, width, full] = spec.split("@");
  const w = Number(width);
  await page.setViewport({ width: w, height: w < 600 ? 844 : 860, deviceScaleFactor: 1 });
  await page.goto("http://localhost:4322/", { waitUntil: "domcontentloaded" });
  await page.evaluate((t) => { localStorage.setItem("ttb-theme", t); localStorage.setItem("ttb-age-confirmed", "1"); }, theme);
  await page.goto("http://localhost:4322" + path, { waitUntil: "networkidle0" });
  if (full) {
    // Trigger lazy images.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
  }
  await new Promise((r) => setTimeout(r, 3200));
  const name = `${outdir}/${path.replace(/\W+/g, "_") || "home"}-${theme}-${w}${full ? "-full" : ""}.png`;
  await page.screenshot({ path: name, fullPage: !!full });
  const m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, smoke: document.querySelector(".hero")?.dataset.smoke }));
  console.log(name, JSON.stringify(m));
}
if (errors.length) console.log("ERRORS", errors);
await browser.close();
