import { defineConfig } from "vite";
export default defineConfig({
  root: "client",
  publicDir: "../public",
  base: "/personality_HarryPotter/",
  build: { outDir: "../dist", emptyOutDir: true, assetsInlineLimit: 1000 },
  test: { root: process.cwd() },
} as import("vite").UserConfig);
