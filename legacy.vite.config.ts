import { defineConfig } from "vite";
export default defineConfig({
  root: "legacy/client",
  publicDir: "../../public",
  base: "/personality_HarryPotter/v1/",
  build: { outDir: "../../dist/v1", emptyOutDir: true },
});
