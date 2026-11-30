import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

/**
 * AI-generated editorial images (src/lib/editorial.ts): placement, labelling, decoding, responsive
 * selection, and that the model-exact renders still serve every technical view.
 * Set CAPTURE_EVIDENCE=1 to also write labelled screenshots to screenshots/final/image-integration/.
 */

const EVIDENCE = "screenshots/final/image-integration";
const capture = process.env.CAPTURE_EVIDENCE === "1";
if (capture) mkdirSync(EVIDENCE, { recursive: true });

const LABEL = { en: "AI-generated concept image", ar: "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي" } as const;
const NATIVE = { hero_day_inspiration: 1586, living_inspiration: 1672, sahel_hero_inspiration: 1586, bustan_hero_inspiration: 1586 } as const;
type Ed = keyof typeof NATIVE;
const LOCALES = ["en", "ar"] as const;

function watch(page: Page) {
  const problems: string[] = [];
  const editorial: string[] = [];
  const renders: string[] = [];
  page.on("pageerror", (e) => problems.push(`pageerror ${e}`));
  page.on("console", (m) => m.type() === "error" && problems.push(`console ${m.text()}`));
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && u.protocol !== "data:" && u.protocol !== "blob:") problems.push(`remote request ${r.url()}`);
    if (u.pathname.startsWith("/editorial/")) editorial.push(u.pathname);
    if (u.pathname.startsWith("/renders/")) renders.push(u.pathname);
  });
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  return { problems, editorial, renders };
}

/** Scroll the element into view and wait until its <img> has really decoded. */
async function decoded(page: Page, selector: string) {
  const img = page.locator(selector).first();
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 30_000 }).toBe(true);
  await img.evaluate((i: HTMLImageElement) => i.decode());
  return img;
}

async function expectEditorial(page: Page, scope: string, id: Ed) {
  const img = await decoded(page, `${scope} picture[data-editorial="${id}"] img`);
  const src = await img.evaluate((i: HTMLImageElement) => i.currentSrc);
  // Chrome supports AVIF, so the <source> must win; only real derivative widths are allowed
  expect(src, `${scope} ${id}`).toMatch(new RegExp(`/editorial/${id}-(800|1586|1600)\\.avif$`));
  const nat = await img.evaluate((i: HTMLImageElement) => i.naturalWidth);
  expect(nat, "never enlarged beyond the native source").toBeLessThanOrEqual(NATIVE[id]);
  // intrinsic size attributes are present (no layout shift) and match the frame's aspect ratio
  const [w, h] = await img.evaluate((i: HTMLImageElement) => [Number(i.getAttribute("width")), Number(i.getAttribute("height"))]);
  expect(w).toBeGreaterThan(0);
  expect(Math.abs(w / h - (await img.evaluate((i: HTMLImageElement) => i.naturalWidth / i.naturalHeight)))).toBeLessThan(0.01);
  // never mirrored, also in RTL
  const transform = await img.evaluate((i) => getComputedStyle(i).transform);
  if (transform !== "none") expect(Number(transform.match(/matrix\(([-\d.e]+)/)?.[1] ?? 1)).toBeGreaterThan(0);
  return img;
}

async function expectBadge(page: Page, scope: string, locale: "en" | "ar") {
  const badge = page.locator(`${scope} .ai-badge`).first();
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText(LABEL[locale]);
  // the badge sits inside its image and is not clipped
  const [b, m] = await badge.evaluate((el) => {
    const media = el.parentElement!.querySelector("img")!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return [
      { l: r.left, r: r.right, t: r.top, b: r.bottom },
      { l: media.left, r: media.right, t: media.top, b: media.bottom },
    ];
  });
  expect(b.l).toBeGreaterThanOrEqual(m.l - 1);
  expect(b.r).toBeLessThanOrEqual(m.r + 1);
  expect(b.t).toBeGreaterThanOrEqual(m.t - 1);
  expect(b.b).toBeLessThanOrEqual(m.b + 1);
  // RTL: label on the inline-start (right) side
  const side = await badge.evaluate((el) => {
    const media = el.parentElement!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return r.left - media.left < media.right - r.right ? "left" : "right";
  });
  expect(side).toBe(locale === "ar" ? "right" : "left");
}

async function cls(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 1500);
      }),
  );
}

const shot = async (page: Page, name: string, fullPage = false) => {
  if (capture) await page.screenshot({ path: `${EVIDENCE}/${name}.jpg`, quality: 90, fullPage });
};

for (const locale of LOCALES) {
  test(`${locale}: home hero is the labelled Villa Rawda-inspired editorial image`, async ({ page }, info) => {
    const w = watch(page);
    await page.goto(`/${locale}/`);
    const img = await expectEditorial(page, ".home-hero", "hero_day_inspiration");
    await expect(img).toHaveAttribute("alt", new RegExp(`^${LABEL[locale]}`));
    await expect(img).toHaveAttribute("loading", "eager");
    await expect(img).toHaveAttribute("fetchpriority", "high");
    await expectBadge(page, ".home-hero", locale);
    await expect(page.locator(".home-hero .hero-caption")).toContainText(LABEL[locale].split(" ")[0]);
    // the disclosure band is still there
    await expect(page.locator(".disclaimer .badge")).toBeVisible();
    // nothing is preloaded as an image (no hidden-locale or alternate-size preloads)
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(0);
    // only one size of the hero is fetched, and the old terrace render is no longer the hero
    expect(w.editorial.filter((p) => p.includes("hero_day_inspiration")).length).toBe(1);
    expect(w.renders.filter((p) => p.includes("terrace"))).toEqual([]);
    // social image is still the model render (AI images are not shared out of context)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/terrace\.jpg$/);
    expect(await cls(page)).toBeLessThan(0.05);
    await page.waitForTimeout(2600); // let the hero-settle animation finish before capturing
    await shot(page, `${info.project.name}-${locale}-home-hero`);
    // the study cards on the home page carry the label too
    for (const id of ["sahel_hero_inspiration", "bustan_hero_inspiration"] as const) {
      await expectEditorial(page, ".works", id);
    }
    await expectBadge(page, ".works .card:has(picture[data-editorial]) ", locale);
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
    // viewport capture with the cards at the top (an element capture of this tall section re-renders the fixed header over it)
    await page.locator(".works .works-grid").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: "instant" }));
    await page.waitForTimeout(800);
    await shot(page, `${info.project.name}-${locale}-home-cards`);
    expect(w.problems, w.problems.join("\n")).toEqual([]);
  });

  for (const [slug, id] of [
    ["dar-sahel", "sahel_hero_inspiration"],
    ["bustan-pavilion", "bustan_hero_inspiration"],
  ] as const) {
    test(`${locale}: ${slug} header is a labelled inspiration view; gallery and OG keep the renders`, async ({ page }, info) => {
      const w = watch(page);
      await page.goto(`/${locale}/projects/${slug}/`);
      const img = await expectEditorial(page, ".study-hero", id);
      await expect(img).toHaveAttribute("alt", new RegExp(`^${LABEL[locale]}`));
      await expect(img).toHaveAttribute("fetchpriority", "high");
      await expectBadge(page, ".study-hero", locale);
      await expect(page.locator(".study-hero .hero-caption")).toContainText(LABEL[locale].split(" ")[0]);
      const render = id.replace("_inspiration", "");
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/og/${render}\\.jpg$`));
      // the gallery still starts with the study's own render, with its render label
      const first = page.locator(".gallery img").first();
      await first.scrollIntoViewIfNeeded();
      await expect(first).toHaveAttribute("src", new RegExp(`/renders/${render}-`));
      // the closed lightbox fetches nothing on load (its first image is no longer the hero's file) ...
      expect(w.renders.filter((p) => p.endsWith(`${render}-1600.avif`) || p.endsWith(`${render}-1600.webp`))).toEqual([]);
      // ... and still shows its image once opened
      await page.locator(".gallery button").first().click();
      await decoded(page, "dialog.lightbox img");
      await page.keyboard.press("Escape");
      expect(await cls(page)).toBeLessThan(0.05);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(2600);
      await shot(page, `${info.project.name}-${locale}-${slug}-hero`);
      expect(w.problems, w.problems.join("\n")).toEqual([]);
    });
  }

  test(`${locale}: services Interiors uses the labelled illustrative interior; other services keep renders`, async ({ page }, info) => {
    const w = watch(page);
    await page.goto(`/${locale}/services/`);
    // lazy until it is near the viewport
    const lazy = page.locator('#interiors picture[data-editorial="living_inspiration"] img');
    await expect(lazy).toHaveAttribute("loading", "lazy");
    await expectEditorial(page, "#interiors", "living_inspiration");
    await expectBadge(page, "#interiors .svc-frame", locale);
    await expect(page.locator("#interiors figcaption")).toContainText(LABEL[locale].split(" ")[0]);
    await expect(page.locator("#architecture .svc-media img")).toHaveAttribute("src", /\/renders\/hero_day-/);
    await expect(page.locator("#landscape .svc-media img")).toHaveAttribute("src", /\/renders\/bustan_hero-/);
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
    await page.locator("#interiors").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    if (capture) await page.locator("#interiors").screenshot({ path: `${EVIDENCE}/${info.project.name}-${locale}-services-interiors.jpg`, quality: 90 });
    expect(w.problems, w.problems.join("\n")).toEqual([]);
  });

  test(`${locale}: Villa Rawda keeps model-exact renders and loads no editorial image`, async ({ page }, info) => {
    const w = watch(page);
    await page.goto(`/${locale}/projects/villa-rawda/?no3d`);
    await expect(page.locator(".hero-media img")).toHaveAttribute("src", /\/renders\/hero_day-1600\.webp$/);
    await expect(page.locator(".hero-media .ai-badge")).toHaveCount(0);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.jpg$/);
    // related cards for the two studies are labelled
    await expectEditorial(page, ".related", "sahel_hero_inspiration");
    // nothing on the model page itself is editorial: only the related cards may be
    const editorialOutsideRelated = await page.$$eval("main picture[data-editorial]", (ps) => ps.filter((p) => !p.closest(".related")).length);
    expect(editorialOutsideRelated).toBe(0);
    expect(w.editorial.every((p) => /sahel_hero_inspiration|bustan_hero_inspiration/.test(p))).toBe(true);
    await page.waitForTimeout(2600);
    await shot(page, `${info.project.name}-${locale}-villa-rawda-untouched`);
    expect(w.problems, w.problems.join("\n")).toEqual([]);
  });
}

test("projects index: study cards labelled, Villa Rawda card is the render", async ({ page }, info) => {
  const w = watch(page);
  await page.goto("/en/projects/");
  await expect(page.locator('.card[data-status="model"] picture[data-editorial]')).toHaveCount(0);
  await expect(page.locator('.card[data-status="model"] img')).toHaveAttribute("src", /\/renders\/hero_day-/);
  await expectEditorial(page, '.card[data-status="study"]', "sahel_hero_inspiration");
  await expectBadge(page, '.card[data-status="study"]', "en");
  // filtered to studies (cards are hidden, not reordered): every visible study card keeps its label on the image
  await page.goto("/en/projects/?status=study");
  await expect(page.locator('.card[data-status="model"]')).toBeHidden();
  for (const slug of ["dar-sahel", "bustan-pavilion"]) await expectBadge(page, `.card:has(a[href$="/projects/${slug}/"])`, "en");
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
  await page.waitForTimeout(800);
  await shot(page, `${info.project.name}-en-projects-filtered-study`);
  expect(w.problems, w.problems.join("\n")).toEqual([]);
});

test("evidence: untouched Villa Rawda hero, live 3D explorer and floor plan", async ({ page }, info) => {
  test.skip(!capture || info.project.name !== "desktop", "evidence capture only (CAPTURE_EVIDENCE=1, desktop)");
  test.setTimeout(240_000);
  const w = watch(page);
  await page.goto("/en/projects/villa-rawda/");
  await expect(page.locator(".hero-media img")).toHaveAttribute("src", /\/renders\/hero_day-1600\.webp$/);
  await page.waitForTimeout(2600);
  await shot(page, "desktop-en-villa-rawda-hero-untouched");
  const stage = page.locator(".stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-ready", "true", { timeout: 120_000 });
  await page.waitForTimeout(2500);
  await stage.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(400);
  await shot(page, "desktop-en-villa-rawda-3d-explorer-untouched");
  await page.locator("#plan").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
  await page.waitForTimeout(600);
  await shot(page, "desktop-en-villa-rawda-plan-untouched");
  expect(w.editorial.filter((p) => !/sahel_hero_inspiration|bustan_hero_inspiration/.test(p))).toEqual([]);
  expect(w.problems, w.problems.join("\n")).toEqual([]);
});

test("every editorial derivative is served and decodes at its stated size", async ({ page }) => {
  await page.goto("/en/");
  const files = Object.entries({
    hero_day_inspiration: [800, 1586],
    living_inspiration: [800, 1600],
    sahel_hero_inspiration: [800, 1586],
    bustan_hero_inspiration: [800, 1586],
  }).flatMap(([id, ws]) => ws.flatMap((w) => ["avif", "webp"].map((f) => ({ url: `/editorial/${id}-${w}.${f}`, w }))));
  const out = await page.evaluate(
    (list) =>
      Promise.all(
        list.map(
          ({ url }) =>
            new Promise<number>((res) => {
              const im = new Image();
              im.onload = () => res(im.naturalWidth);
              im.onerror = () => res(-1);
              im.src = url;
            }),
        ),
      ),
    files,
  );
  expect(out).toEqual(files.map((f) => f.w));
});

test("narrow phones: editorial heroes and cards fit and pick the small file at 320/375/412 px", async ({ browser }, info) => {
  test.skip(info.project.name !== "desktop", "own viewport contexts; run once");
  for (const width of [320, 375, 412]) {
    // `screen` must match the phone: the desktop project's device preset would otherwise report a
    // 1920 px screen, which real phones never have, and Chrome's preload scanner sizes srcset from it
    const ctx = await browser.newContext({ viewport: { width, height: 780 }, screen: { width, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const fetched: string[] = [];
    page.on("request", (r) => r.url().includes("/editorial/") && fetched.push(r.url().split("/").pop()!));
    for (const locale of LOCALES) {
      fetched.length = 0;
      await page.goto(`/${locale}/?no3d`);
      const img = await expectEditorial(page, ".home-hero", "hero_day_inspiration");
      // DPR 1 phone: the 800 px derivative is enough
      expect(await img.evaluate((i: HTMLImageElement) => i.currentSrc), `${locale} @${width}px`).toMatch(/-800\.avif$/);
      // and only that one file is transferred for the hero (no duplicate larger download)
      expect(fetched.filter((f) => f.startsWith("hero_day_inspiration")), `${locale} @${width}px`).toEqual(["hero_day_inspiration-800.avif"]);
      await expectBadge(page, ".home-hero", locale);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${locale} home @${width}`).toBeLessThanOrEqual(0);
      await page.waitForTimeout(2600);
      if (capture && width !== 412) await page.screenshot({ path: `${EVIDENCE}/phone${width}-${locale}-home-hero.jpg`, quality: 90 });
      await page.goto(`/${locale}/projects/bustan-pavilion/?no3d`);
      await expectEditorial(page, ".study-hero", "bustan_hero_inspiration");
      await expectBadge(page, ".study-hero", locale);
      await page.waitForTimeout(2600);
      if (capture && width === 375) await page.screenshot({ path: `${EVIDENCE}/phone${width}-${locale}-bustan-hero.jpg`, quality: 90 });
    }
    await ctx.close();
  }
});
