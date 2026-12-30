import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "words",
    compatibilityDate: "2026-12-30",
    domains: ["words.holden.dev"],
  },
});
