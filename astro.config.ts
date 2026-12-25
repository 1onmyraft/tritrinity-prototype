import { defineConfig } from "astro/config";
import { site } from "./src/site.config";

// SITE and BASE override the domain for a folder deploy (see `npm run build:pages`).
export default defineConfig({
  site: process.env.SITE ?? site.url,
  base: process.env.BASE ?? "/",
  trailingSlash: "ignore",
});
