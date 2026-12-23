import { defineConfig } from "@playwright/test";

const address = "http://localhost:4173";

/** The built page on the two screens of REQ-78, in Chromium only (ADR-0005). */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // A step that is not there in 5 s never comes: a red run stays under the minute of ADR-0005.
  timeout: 10_000,
  reporter: "list",
  use: { baseURL: address, actionTimeout: 5_000 },
  projects: [
    { name: "computer", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { viewport: { width: 390, height: 740 }, isMobile: true, hasTouch: true } },
  ],
  webServer: { command: "pnpm preview", url: address },
});
