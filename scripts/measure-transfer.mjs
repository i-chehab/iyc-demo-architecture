// Measure bytes transferred per page with a cold cache: on load (no scrolling) and after reading the
// whole page (scrolled, so lazy images load). Used for the before/after table in
// docs/IMAGE_INTEGRATION_REPORT.md. Localhost only, so timings are not meaningful; bytes are.
//
//   node scripts/serve-static.mjs out            # PORT=4180, in another shell
//   node scripts/measure-transfer.mjs http://127.0.0.1:4180 > after.json
import { chromium, devices } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:4173";
const PAGES = ["/en/", "/ar/", "/en/projects/", "/en/projects/dar-sahel/", "/ar/projects/bustan-pavilion/", "/en/services/", "/en/projects/villa-rawda/"];
const PROFILES = {
  desktop: { viewport: { width: 1440, height: 900 }, screen: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: devices["Pixel 7"],
};

const kind = (u) => {
  const p = new URL(u).pathname;
  if (p.endsWith(".js")) return "js";
  if (/\.(avif|webp|jpe?g|png|svg)$/.test(p)) return "img";
  if (p.endsWith(".woff2")) return "font";
  if (p.endsWith(".glb")) return "glb";
  return "doc";
};

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const out = [];
for (const [profile, opts] of Object.entries(PROFILES)) {
  for (const path of PAGES) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const log = [];
    let phase = "load";
    page.on("requestfinished", async (r) => {
      const s = await r.sizes().catch(() => null);
      if (s) log.push({ phase, url: r.url(), kind: kind(r.url()), bytes: s.responseBodySize + s.responseHeadersSize });
    });
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const lcp = await page.evaluate(
      () =>
        new Promise((res) => {
          new PerformanceObserver((l) => {
            const e = l.getEntries().at(-1);
            res(e ? { url: e.url || null, size: e.size, el: e.element?.tagName ?? null } : null);
          }).observe({ type: "largest-contentful-paint", buffered: true });
          setTimeout(() => res(null), 500);
        }),
    );
    phase = "scroll";
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 150));
      }
    });
    await page.waitForTimeout(1500);
    const sum = (f) => log.filter(f).reduce((a, b) => a + b.bytes, 0);
    const row = { profile, path, lcp: lcp?.url ? new URL(lcp.url).pathname : lcp?.el ?? null };
    for (const k of ["js", "img", "font", "doc", "glb"]) {
      row[`load_${k}`] = sum((e) => e.phase === "load" && e.kind === k);
      row[`all_${k}`] = sum((e) => e.kind === k);
    }
    row.load_total = sum((e) => e.phase === "load");
    row.all_total = sum(() => true);
    row.load_images = log.filter((e) => e.phase === "load" && e.kind === "img").map((e) => new URL(e.url).pathname);
    out.push(row);
    await ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
