// The site can live at a domain root ("/") or under a folder (GitHub Pages:
// "/tritrinity-prototype/"). Every internal link goes through these.

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** "/shop" → "/tritrinity-prototype/shop" when built under a folder. */
export const href = (path: string) => base + path;

/** Full URL for canonical links, the sitemap and share previews. */
export const absolute = (path: string) => new URL(href(path), import.meta.env.SITE).href;
