import type { APIRoute } from "astro";
import { absolute, href } from "../lib/paths";

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\nDisallow: ${href("/cart")}\n\nSitemap: ${absolute("/sitemap.xml")}\n`, {
    headers: { "Content-Type": "text/plain" },
  });
