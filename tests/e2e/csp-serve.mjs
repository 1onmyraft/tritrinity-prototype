// Serves dist/ with the CSP from public/_headers, like Netlify/Cloudflare would.
import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
const root = process.argv[2];
const csp = readFileSync(join(root, "_headers"), "utf8").match(/Content-Security-Policy: (.*)/)[1];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".xml": "application/xml", ".txt": "text/plain" };
http.createServer((req, res) => {
  let p = join(root, decodeURIComponent(req.url.split("?")[0]));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, "index.html");
  if (!existsSync(p)) { res.writeHead(404, { "Content-Security-Policy": csp, "Content-Type": "text/html" }); return res.end(readFileSync(join(root, "404.html"))); }
  res.writeHead(200, { "Content-Security-Policy": csp, "Content-Type": types[extname(p)] ?? "application/octet-stream" });
  res.end(readFileSync(p));
}).listen(4323);
