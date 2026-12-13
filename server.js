// Local server: `npm start` then open http://localhost:3000
// Loads .env, serves the public/ folder, and routes /api/* to the same handlers Vercel uses.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { join, extname, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

// Tiny .env loader (no dependencies). Real environment variables win.
const envPath = join(root, ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const { generateHandler, modelsHandler } = await import("./lib/handler.js");
const { photosHandler } = await import("./lib/photos.js");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json",
};
const publicDir = join(root, "public");

async function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const filePath = normalize(join(publicDir, urlPath === "/" ? "index.html" : urlPath));
  if (!filePath.startsWith(publicDir)) return notFound(res);
  try {
    if (!(await stat(filePath)).isFile()) return notFound(res);
    res.setHeader("Content-Type", TYPES[extname(filePath)] || "application/octet-stream");
    res.end(await readFile(filePath));
  } catch {
    notFound(res);
  }
}

function notFound(res) {
  res.statusCode = 404;
  res.end("Not found");
}

const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://x").pathname;
    if (path === "/api/generate") return await generateHandler(req, res);
    if (path === "/api/models") return await modelsHandler(req, res);
    if (path === "/api/photos") return await photosHandler(req, res);
    return await serveStatic(req, res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.statusCode = 500;
    res.end();
  }
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => console.log(`Site builder running at http://localhost:${port}`));
export default server;
