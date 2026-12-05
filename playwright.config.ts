import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://127.0.0.1:4329", acceptDownloads: true },
  webServer: { command: "python3 -m http.server 4329 --bind 127.0.0.1 -d dist", url: "http://127.0.0.1:4329/", reuseExistingServer: true },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], deviceScaleFactor: 2 } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
});
