import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4174);
// Software WebGL so 3D runs deterministically in headless Chrome without a GPU.
const swGL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
// Uses the system Chrome (channel "chrome"); set PW_CHANNEL="" to use Playwright's bundled Chromium instead.
const channel = process.env.PW_CHANNEL ?? "chrome";
// PW_HEADED=1 runs a visible browser on the real GPU (much faster 3D than SwiftShader).
const headed = process.env.PW_HEADED === "1";
const glArgs = headed ? ["--ignore-gpu-blocklist"] : swGL;

export default defineConfig({
  testDir: "tests",
  timeout: 300_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: channel || undefined,
    headless: !headed,
    trace: "off",
  },
  webServer: {
    command: `node scripts/serve-static.mjs out`,
    url: `http://127.0.0.1:${PORT}/en/`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
    timeout: 30_000,
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions: { args: glArgs } },
      testMatch: /(core|site|media)\.spec\.ts/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], launchOptions: { args: glArgs } },
      testMatch: /(core|site|media)\.spec\.ts/,
    },
    {
      name: "reduced-motion",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", launchOptions: { args: glArgs } },
      testMatch: /core\.spec\.ts/,
    },
    {
      name: "no-webgl",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } },
      testMatch: /fallback\.spec\.ts/,
    },
  ],
});
