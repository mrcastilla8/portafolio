import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  testDir: "tests",
  use: {
    channel: process.env.CI ? "chromium" : "chrome",
    baseURL: "http://127.0.0.1:4173",
    launchOptions: { args: ["--disable-webgl"] },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --strictPort",
    url: "http://127.0.0.1:4173",
  },
});
