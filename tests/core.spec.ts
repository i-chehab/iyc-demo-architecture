import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

const SHOTS = "screenshots";
/** The flagship project page (was the single-page site at /en/ before v3). */
const VILLA = "/en/projects/villa-rawda/";
const VILLA_AR = "/ar/projects/villa-rawda/";
mkdirSync(SHOTS, { recursive: true });

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

/**
 * Full-page captures don't scroll, so lazy images below the fold would never be requested and
 * scroll-reveal blocks stay hidden. Walk the page once (as a reader would), then wait until every
 * <img> has actually decoded, so blank tiles in a capture mean a real bug, not a capture artifact.
 */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    const visibleDone = () =>
      [...document.querySelectorAll<HTMLImageElement>("main img")].every((img) => {
        const r = img.getBoundingClientRect();
        const onScreen = r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
        return !onScreen || (img.complete && img.naturalWidth > 0);
      });
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      // wait (bounded) for whatever lazy images are now on screen, as a reader's browser would
      for (let t = 0; t < 50 && !visibleDone(); t++) await new Promise((r) => setTimeout(r, 100));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  });
  // the closed lightbox <dialog> and the 3D stage poster are not part of the page flow
  await expectImagesLoaded(page, "main img:not(.stage-still):not(dialog img)");
  // decoding="async" images can still be undecoded when the full-page capture re-lays out the page
  await page.$$eval("main img:not(dialog img)", (imgs) => Promise.all((imgs as HTMLImageElement[]).map((i) => i.decode().catch(() => {}))));
  await page.waitForTimeout(1200);
}

async function expectImagesLoaded(page: Page, selector: string) {
  await expect
    .poll(
      () =>
        page.$$eval(selector, (imgs) =>
          (imgs as HTMLImageElement[]).filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src),
        ),
      { timeout: 30_000 },
    )
    .toEqual([]);
}

/** Viewport screenshot with the stage in view (element screenshots of a WebGL canvas can come back blank). */
async function shootStage(page: Page, path: string) {
  await page.locator(".stage").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path });
}

async function waitForModel(page: Page) {
  const stage = page.locator(".stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-ready", "true", { timeout: 90_000 });
  // let the establishing camera move settle
  await page.waitForTimeout(2500);
}

test("root redirects to English", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
});

test("English: hero, disclaimer, CTA and metadata", async ({ page }, info) => {
  const errors = trackErrors(page);
  await page.goto(VILLA);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Villa Rawda");
  await expect(page.getByText(/not a property listing, not a certified floor plan/i).first()).toBeVisible();
  const cta = page.getByRole("link", { name: /start a conversation with iyc/i }).first();
  await expect(cta).toHaveAttribute("href", "https://iyc.global/");
  await expect(cta).toHaveAttribute("target", "_blank");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.jpg$/);
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-en-hero.png` });
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-en-full.png`, fullPage: true });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("3D explorer: rooms, cutaway, plan sync, day/night", async ({ page }, info) => {
  const errors = trackErrors(page);
  await page.goto(`${VILLA}#explore`);
  await waitForModel(page);
  await expect(page.locator(".stage canvas")).toBeVisible();
  await shootStage(page, `${SHOTS}/${info.project.name}-3d-exterior-day.png`);

  const panel = page.locator(".panel");
  await panel.getByRole("button", { name: "Living pavilion" }).click();
  await expect(panel.getByRole("button", { name: "Living pavilion" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".room-card .room-name")).toHaveText("Living pavilion");
  await expect(page.locator('.plan-room[data-active]')).toHaveCount(1);
  await page.waitForTimeout(2600);
  await shootStage(page, `${SHOTS}/${info.project.name}-3d-living.png`);

  await page.getByRole("button", { name: "Night" }).click();
  await expect(page.getByRole("button", { name: "Night" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Exterior orbit" }).click();
  await page.waitForTimeout(2800);
  await shootStage(page, `${SHOTS}/${info.project.name}-3d-exterior-night.png`);

  // night cutaway of a ground-floor room (should be lamp-lit, not blown out)
  await panel.getByRole("button", { name: "Living pavilion" }).click();
  await page.waitForTimeout(2600);
  await shootStage(page, `${SHOTS}/${info.project.name}-3d-living-night.png`);

  // upper level: plan follows the selection
  await panel.getByRole("button", { name: "Principal suite" }).click();
  await expect(page.locator(".plan-svg")).toHaveAttribute("data-level", "L1");
  await page.waitForTimeout(2600);
  await shootStage(page, `${SHOTS}/${info.project.name}-3d-suite-night.png`);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("keyboard control of the model", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow covered on desktop");
  await page.goto(`${VILLA}#explore`);
  await waitForModel(page);
  const canvas = page.locator(".stage-canvas");
  await canvas.focus();
  await page.keyboard.press("3");
  await expect(page.locator(".room-card .room-name")).toHaveText("Living pavilion");
  await page.keyboard.press("n");
  await expect(page.getByRole("button", { name: "Night" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Exterior orbit" })).toHaveAttribute("aria-pressed", "true");
});

test("floor plan selection drives the explorer", async ({ page }, info) => {
  await page.goto(`${VILLA}#plan`);
  const plan = page.locator(".plan-svg");
  await plan.scrollIntoViewIfNeeded();
  await page.locator('.plan-room[aria-label^="Kitchen"]').click();
  await expect(page.locator('.plan-room[aria-label^="Kitchen"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".panel").getByRole("button", { name: "Kitchen & dining" })).toHaveAttribute("aria-pressed", "true");
  await page.locator('.plan-room[aria-label^="Courtyard"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".room-card .room-name")).toHaveText("Courtyard");
  await page.getByRole("button", { name: "Upper", exact: true }).click();
  await expect(plan).toHaveAttribute("data-level", "L1");
  await page.getByRole("button", { name: "Ground", exact: true }).click();
  await page.locator(".plan-figure").screenshot({ path: `${SHOTS}/${info.project.name}-plan.png` });
});

test("gallery images load when scrolled into view", async ({ page }) => {
  const failed: string[] = [];
  page.on("response", (r) => {
    if (r.url().includes("/renders/") && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(VILLA);
  await page.locator("#gallery").scrollIntoViewIfNeeded();
  for (const img of await page.locator(".gallery-grid img").all()) await img.scrollIntoViewIfNeeded();
  await expectImagesLoaded(page, ".gallery-grid img");
  expect(await page.locator(".gallery-grid img").count()).toBe(8);
  expect(failed).toEqual([]);
});

test("explorer layout: controls grouped, panel fits, no sideways scroll", async ({ page, isMobile }) => {
  await page.goto(`${VILLA}#explore`);
  await waitForModel(page);
  await expect(page.locator(".stage-hud")).toContainText("Exterior orbit");
  await expect(page.getByRole("group", { name: "Zoom" })).toBeVisible();
  await page.locator(".panel").getByRole("button", { name: "Principal suite" }).click();
  await expect(page.locator(".stage-hud")).toContainText("Upper level");
  await expect(page.locator(".stage-hud")).toContainText("Roof lifted");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  if (!isMobile) {
    // desktop: the panel never grows past the stage, the room list and help stay in view
    const stage = (await page.locator(".stage").boundingBox())!;
    const panel = (await page.locator(".panel").boundingBox())!;
    expect(Math.abs(panel.height - stage.height)).toBeLessThan(2);
    const help = (await page.locator(".panel .help").last().boundingBox())!;
    expect(help.y + help.height).toBeLessThanOrEqual(panel.y + panel.height + 1);
  }
  // the stage controls do not overlap each other
  const bar = await page.locator(".stage-bar .seg, .stage-bar .chip").evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.top, r.right, r.bottom]),
  );
  for (let i = 0; i < bar.length; i++)
    for (let j = i + 1; j < bar.length; j++) {
      const [a, b] = [bar[i], bar[j]];
      const overlap = a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
      expect(overlap, `controls ${i} and ${j} overlap`).toBe(false);
    }
});

test("plan keeps north up and to the right in both languages", async ({ page }) => {
  for (const locale of ["en", "ar"]) {
    await page.goto(`/${locale}/projects/villa-rawda/#plan`);
    const svg = (await page.locator(".plan-svg").boundingBox())!;
    const north = (await page.locator(".plan-north").boundingBox())!;
    expect(north.x + north.width / 2, `${locale} north arrow`).toBeGreaterThan(svg.x + svg.width / 2);
    expect(north.y, `${locale} north arrow`).toBeLessThan(svg.y + svg.height / 2);
  }
});

test("gallery lightbox opens and closes", async ({ page }) => {
  await page.goto(`${VILLA}#gallery`);
  const first = page.getByRole("button", { name: /Enlarge: Courtyard/ });
  await first.click();
  const dlg = page.locator("dialog.lightbox");
  await expect(dlg).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(dlg.locator("figcaption strong")).toHaveText("Living pavilion");
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
  await expect(first).toBeFocused();
});

test("Arabic: RTL layout and translated content", async ({ page }, info) => {
  const errors = trackErrors(page);
  await page.goto(VILLA_AR);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("فيلا الروضة");
  await expect(page.getByRole("link", { name: "ابدأ محادثة مع IYC" }).first()).toHaveAttribute("href", "https://iyc.global/");
  // logical layout: the wordmark sits on the right in RTL
  const box = await page.locator(".wordmark").boundingBox();
  const vw = page.viewportSize()!.width;
  expect(box!.x + box!.width / 2).toBeGreaterThan(vw / 2);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-ar-hero.png` });
  await page.locator("#explore").scrollIntoViewIfNeeded();
  await waitForModel(page);
  await page.locator(".panel").getByRole("button", { name: "الفناء" }).click();
  await expect(page.locator(".room-card .room-name")).toHaveText("الفناء");
  await page.waitForTimeout(2600);
  await shootStage(page, `${SHOTS}/${info.project.name}-ar-explore.png`);
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-ar-full.png`, fullPage: true });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("mobile: menu and opt-in model interaction", async ({ page, isMobile }, info) => {
  test.skip(!isMobile, "mobile only");
  await page.goto(VILLA);
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  const nav = page.getByRole("navigation", { name: "Primary" }).first();
  await expect(nav.getByRole("link", { name: "Projects" })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-menu.png` });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("link", { name: "Explore the model" }).first().click();
  await waitForModel(page);
  const stage = page.locator(".stage");
  await expect(stage).not.toHaveAttribute("data-engaged", "true");
  const engage = page.getByRole("button", { name: "Interact with the model" });
  await engage.click();
  await expect(stage).toHaveAttribute("data-engaged", "true");
  await shootStage(page, `${SHOTS}/${info.project.name}-explore.png`);
});

test("reduced motion disables decorative animation", async ({ page }) => {
  test.skip(test.info().project.name !== "reduced-motion", "reduced-motion project only");
  await page.goto(VILLA);
  const dur = await page.locator(".hero-media img").evaluate((el) => getComputedStyle(el).animationDuration);
  expect(parseFloat(dur)).toBeLessThan(0.01);
  await page.locator("#project .principles li").first().scrollIntoViewIfNeeded();
  await expect(page.locator("#project .principles li").first()).toHaveCSS("opacity", "1");
});
