import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

/** Website journeys added in v3: routes, navigation, locale switching, filters, galleries, brief planner. */

const SHOTS = "screenshots/v3";
mkdirSync(SHOTS, { recursive: true });

const PATHS = [
  "/",
  "/projects/",
  "/projects/villa-rawda/",
  "/projects/dar-sahel/",
  "/projects/bustan-pavilion/",
  "/studio/",
  "/services/",
  "/process/",
  "/journal/",
  "/journal/courtyard-climate/",
  "/journal/five-materials/",
  "/contact/",
  "/about-this-demo/",
];
const ROUTES = ["en", "ar"].flatMap((l) => PATHS.map((p) => `/${l}${p}`));

function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`pageerror ${e}`));
  page.on("console", (m) => m.type() === "error" && problems.push(`console ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  return problems;
}

/** Scroll once through the page so lazy images load, then reveal everything. */
async function readThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  });
  await expect
    .poll(
      () =>
        page.$$eval("main img:not(.stage-still):not(dialog img)", (imgs) =>
          (imgs as HTMLImageElement[]).filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src),
        ),
      { timeout: 30_000 },
    )
    .toEqual([]);
}

test.describe("routes", () => {
  test.skip(({ isMobile }) => isMobile, "route sweep runs on desktop");

  test("every route loads directly with one h1, title, canonical, hreflang and no missing assets", async ({ page }) => {
    test.setTimeout(600_000);
    const problems = watch(page);
    const titles = new Set<string>();
    for (const r of ROUTES) {
      const res = await page.goto(r);
      expect(res?.status(), r).toBe(200);
      await expect(page.locator("h1"), r).toHaveCount(1);
      const locale = r.slice(1, 3);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${r.replace(/\//g, "\\/")}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\.jpg$/);
      titles.add(await page.title());
      // every outbound link goes to iyc.global only
      const external = await page.$$eval("a[href^='http']", (as) => as.map((a) => (a as HTMLAnchorElement).href));
      for (const h of external) expect(h, `${r} external link`).toBe("https://iyc.global/");
      await readThrough(page);
    }
    expect(titles.size, "unique titles").toBe(ROUTES.length);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("unknown path serves the 404 page", async ({ page }) => {
    const res = await page.goto("/en/no-such-page/");
    expect(res?.status()).toBe(404);
  });
});

test("primary navigation: every link, active state, breadcrumbs (both locales)", async ({ page, isMobile }) => {
  test.skip(isMobile, "mobile menu covered separately");
  const problems = watch(page);
  const items: [string, string, string][] = [
    ["Projects", "المشاريع", "/projects/"],
    ["Studio", "الاستوديو", "/studio/"],
    ["Services", "الخدمات", "/services/"],
    ["Process", "منهج العمل", "/process/"],
    ["Journal", "المدوّنة", "/journal/"],
    ["Inquire", "استفسار", "/contact/"],
  ];
  for (const locale of ["en", "ar"] as const) {
    await page.goto(`/${locale}/`);
    for (const [en, ar, path] of items) {
      const nav = page.getByRole("navigation", { name: locale === "en" ? "Primary" : "التنقل الرئيسي" });
      await nav.getByRole("link", { name: locale === "en" ? en : ar, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}${path}$`));
      await expect(nav.getByRole("link", { name: locale === "en" ? en : ar, exact: true })).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".crumbs [aria-current='page']")).toBeVisible();
    }
    // wordmark returns home
    await page.locator(".wordmark").click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/$`));
  }
  expect(problems, problems.join("\n")).toEqual([]);
});

test("language switch keeps the page and the section", async ({ page }) => {
  await page.goto("/en/projects/dar-sahel/");
  await page.getByRole("link", { name: "العربية" }).first().click();
  await expect(page).toHaveURL(/\/ar\/projects\/dar-sahel\/$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toHaveText("دار الساحل");
  await page.goto("/ar/projects/villa-rawda/#plan");
  await page.getByRole("link", { name: "English" }).first().click();
  await expect(page).toHaveURL(/\/en\/projects\/villa-rawda\/#plan$/);
  await expect(page.locator("h1")).toHaveText("Villa Rawda");
});

test("projects index: filters, URL state, deep links and empty state", async ({ page }, info) => {
  await page.goto("/en/projects/");
  const cards = page.locator(".project-list > li");
  await expect(cards.filter({ visible: true })).toHaveCount(3);
  await page.getByRole("radio", { name: "Pavilion" }).check();
  await expect(page).toHaveURL(/\?type=pavilion$/);
  await expect(cards.filter({ visible: true })).toHaveCount(1);
  await expect(cards.filter({ visible: true })).toContainText("Bustan Pavilion");
  await expect(page.locator(".filter-count")).toHaveText("Showing 1 of 3 projects");
  // combined filter with no result -> empty state with reset
  await page.getByRole("radio", { name: "Explorable model" }).check();
  await expect(page).toHaveURL(/\?type=pavilion&status=model$/);
  await expect(page.getByText("No project matches both filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards.filter({ visible: true })).toHaveCount(3);
  await expect(page).toHaveURL(/\/en\/projects\/$/);
  // deep link straight into a filtered view, in Arabic
  await page.goto("/ar/projects/?status=study");
  await expect(cards.filter({ visible: true })).toHaveCount(2);
  await expect(page.getByRole("radio", { name: "دراسة مفاهيمية" })).toBeChecked();
  await page.waitForTimeout(400); // let the chip colour transition finish before capturing
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-ar-projects-filtered.png` });
  // keyboard: radios are reachable and operable
  await page.goto("/en/projects/");
  await page.getByRole("radio", { name: "House" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Pavilion" })).toBeChecked();
  await expect(cards.filter({ visible: true })).toHaveCount(1);
  // card opens the project
  await page.getByRole("radio", { name: "All" }).first().check();
  await page.getByRole("link", { name: "Dar Sahel" }).first().click();
  await expect(page).toHaveURL(/\/en\/projects\/dar-sahel\/$/);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Projects");
});

test("concept study page: figures, gallery lightbox with keyboard, related works", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/en/projects/bustan-pavilion/");
  await expect(page.locator("h1")).toHaveText("Bustan Pavilion");
  await expect(page.locator(".hero-tags")).toContainText("Concept study");
  await expect(page.locator(".facts dd").first()).toBeVisible();
  await expect(page.getByText(/no floor plan is published/)).toBeVisible();
  await page.getByRole("button", { name: "Enlarge: Under the vaults" }).click();
  const dlg = page.locator("dialog.lightbox");
  await expect(dlg).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dlg.locator("figcaption strong")).toHaveText("West end");
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
  await expect(page.getByRole("button", { name: "Enlarge: Under the vaults" })).toBeFocused();
  await expect(page.locator(".related .card")).toHaveCount(2);
  await page.locator(".related").getByRole("link", { name: "Villa Rawda" }).click();
  await expect(page).toHaveURL(/\/en\/projects\/villa-rawda\/$/);
  expect(problems, problems.join("\n")).toEqual([]);
});

test("journal: index to article and back, figures load", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/en/journal/");
  await page.getByRole("link", { name: "The courtyard as a climate device" }).first().click();
  await expect(page).toHaveURL(/\/en\/journal\/courtyard-climate\/$/);
  await expect(page.locator(".prose h2")).toHaveCount(4);
  await expect(page.locator(".prose blockquote")).toHaveCount(1);
  await readThrough(page);
  await page.locator(".related").getByRole("link", { name: "Five materials, no more" }).click();
  await expect(page).toHaveURL(/\/en\/journal\/five-materials\/$/);
  expect(problems, problems.join("\n")).toEqual([]);
});

test("contact: brief planner works locally and sends nothing", async ({ page, context, browserName }) => {
  const outbound: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1")) outbound.push(r.url());
  });
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en/contact/");
  await expect(page.getByText("Choose at least one answer to see a summary.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy summary" })).toBeDisabled();
  await page.getByRole("radio", { name: "A garden pavilion" }).check();
  await page.getByRole("radio", { name: "I have a site" }).check();
  await page.getByRole("radio", { name: "Coast", exact: true }).check();
  await page.getByRole("checkbox", { name: "Water in the garden" }).check();
  await page.getByRole("checkbox", { name: "Privacy" }).check();
  const summary = page.locator(".bp-lines");
  await expect(summary).toContainText("A garden pavilion");
  await expect(summary).toContainText("Water in the garden, Privacy");
  await page.getByRole("button", { name: "Copy summary" }).click();
  await expect(page.getByRole("status")).toHaveText(/Copied to the clipboard|Copying is not available/);
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("Choose at least one answer to see a summary.")).toBeVisible();
  // the only way out is the clearly labelled IYC link
  const iyc = page.getByRole("link", { name: /Start a conversation with IYC/ });
  for (const l of await iyc.all()) await expect(l).toHaveAttribute("href", "https://iyc.global/");
  await expect(page.locator("form[action]")).toHaveCount(0);
  expect(outbound).toEqual([]);
});

test("Arabic contact: planner summary uses Arabic separators", async ({ page }) => {
  await page.goto("/ar/contact/");
  await page.getByRole("checkbox", { name: "ماء في الحديقة" }).check();
  await page.getByRole("checkbox", { name: "الخصوصية" }).check();
  await expect(page.locator(".bp-lines")).toContainText("ماء في الحديقة، الخصوصية");
});

test("mobile: menu opens, lists every section, navigates and closes", async ({ page, isMobile }, info) => {
  test.skip(!isMobile, "mobile only");
  for (const locale of ["en", "ar"] as const) {
    await page.goto(`/${locale}/`);
    const btn = page.locator(".menu-btn");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    const links = page.locator("#site-nav a");
    await expect(links).toHaveCount(6);
    for (const l of await links.all()) {
      await expect(l).toBeVisible();
      const b = (await l.boundingBox())!;
      expect(b.height, "touch target").toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-${locale}-menu.png` });
    await links.first().click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/$`));
    await expect(btn).toHaveAttribute("aria-expanded", "false");
  }
});

test("narrow phones: no horizontal overflow at 320, 375 and 412 px", async ({ browser }) => {
  test.setTimeout(600_000);
  for (const width of [320, 375, 412]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const r of ROUTES) {
      await page.goto(`${r}?no3d`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${r} @${width}px`).toBeLessThanOrEqual(0);
    }
    if (width === 320) {
      await page.goto("/ar/contact/");
      await page.locator(".menu-btn").click();
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, "open menu @320").toBeLessThanOrEqual(0);
    }
    await ctx.close();
  }
});

test("representative screenshots", async ({ page, isMobile }, info) => {
  test.setTimeout(300_000);
  const set = isMobile
    ? ["/en/", "/ar/", "/en/projects/", "/ar/projects/dar-sahel/", "/en/contact/"]
    : ["/en/", "/ar/", "/en/projects/", "/en/projects/dar-sahel/", "/en/projects/bustan-pavilion/", "/ar/projects/villa-rawda/", "/en/studio/", "/en/services/", "/ar/process/", "/en/journal/courtyard-climate/", "/en/contact/"];
  for (const r of set) {
    await page.goto(`${r}?no3d`);
    await readThrough(page);
    await page.waitForTimeout(1200);
    const name = r.replace(/\//g, "-").replace(/^-|-$/g, "");
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-${name}-top.png` });
    await page.screenshot({ path: `${SHOTS}/${info.project.name}-${name}-full.png`, fullPage: true });
  }
});
