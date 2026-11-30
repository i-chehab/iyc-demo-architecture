// Minimal dependency-free static server for the exported site (out/). Localhost only.
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "out");
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? "127.0.0.1";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  let p = join(root, clean);
  if (!p.startsWith(root)) return null;
  try {
    if (statSync(p).isDirectory()) p = join(p, "index.html");
    statSync(p);
    return p;
  } catch {
    try {
      statSync(p + ".html");
      return p + ".html";
    } catch {
      return null;
    }
  }
}

createServer((req, res) => {
  const file = resolveFile(req.url ?? "/");
  if (!file) {
    const nf = join(root, "404.html");
    res.writeHead(404, { "content-type": types[".html"] });
    try {
      createReadStream(nf).pipe(res);
    } catch {
      res.end("Not found");
    }
    return;
  }
  const ext = extname(file);
  const immutable = file.includes(`${join(root, "_next", "static")}`);
  res.writeHead(200, {
    "content-type": types[ext] ?? "application/octet-stream",
    "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
    "x-content-type-options": "nosniff",
  });
  createReadStream(file).pipe(res);
}).listen(port, host, () => console.log(`Serving ${root} at http://${host}:${port}/`));
