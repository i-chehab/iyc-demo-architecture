import { expect, test } from "@playwright/test";

test("no WebGL: still images, room descriptions and plan remain usable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/en/projects/villa-rawda/#explore");
  await expect(page.getByText("3D view unavailable on this device")).toBeVisible();
  await expect(page.locator(".stage canvas")).toHaveCount(0);
  const still = page.locator(".stage-still");
  await expect(still).toHaveAttribute("src", /hero_day-1600\.webp/);
  await page.locator(".panel").getByRole("button", { name: "Living pavilion" }).click();
  await expect(page.locator(".stage-still")).toHaveAttribute("src", /living-1600\.webp/);
  await expect(page.locator(".room-card .room-name")).toHaveText("Living pavilion");
  await page.locator('.plan-room[aria-label^="Principal suite"]').count();
  await page.getByRole("button", { name: "Upper", exact: true }).click();
  await page.locator('.plan-room[aria-label^="Principal suite"]').click();
  await expect(page.locator(".stage-still")).toHaveAttribute("src", /suite-1600\.webp/);
  await page.locator("#explore").screenshot({ path: "screenshots/no-webgl-explore.png" });
  expect(errors, errors.join("\n")).toEqual([]);
});
