import type { APIRoute } from "astro";
import { products } from "../data/catalog";
import { site } from "../site.config";

export const GET: APIRoute = () => {
  const paths = [
    "/",
    "/shop",
    "/about",
    "/faq",
    "/learn",
    "/lab-reports",
    "/contact",
    ...products.map((p) => `/products/${p.slug}`),
    ...["shipping", "returns", "privacy", "terms"].map((p) => `/policies/${p}`),
  ];
  const urls = paths.map((p) => `<url><loc>${new URL(p, site.url).href}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
