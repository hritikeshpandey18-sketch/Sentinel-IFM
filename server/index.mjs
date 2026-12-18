// Production server: serves the built site (dist/) and the admin API with its SQLite database.
// Run:  npm run build && npm run serve   →  http://localhost:8080
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { handle } from "./admin-api.mjs";

const PORT = Number(process.env.PORT || 8080);
const DIST = join(process.cwd(), "dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };

async function file(p) { try { const s = await stat(p); return s.isFile() ? p : s.isDirectory() ? file(join(p, "index.html")) : null; } catch { return null; } }

createServer(async (req, res) => {
  if (req.url.startsWith("/api/admin")) return handle(req, res);
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const found = (await file(join(DIST, path))) || (await file(join(DIST, "404.html")));
  if (!found) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(found.endsWith("404.html") && !path.endsWith("404.html") ? 404 : 200, {
    "Content-Type": TYPES[extname(found)] || "application/octet-stream",
    "Cache-Control": found.includes(`${join("dist", "assets")}`) ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(await readFile(found));
}).listen(PORT, () => console.log(`Sentinel site + admin running on http://localhost:${PORT}`));
