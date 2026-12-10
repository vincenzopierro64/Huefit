import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import viteI18n from "./i18n/vite-i18n.mjs";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "node:path";
import fs from "node:fs";

// SINGLE=1 produce un unico file HTML (per l'anteprima web pubblicata)
const single = process.env.SINGLE === "1";

// Dà al service worker un numero di versione nuovo a ogni build, così i telefoni scaricano l'aggiornamento
const swVersion = () => ({
  name: "sw-version",
  apply: "build",
  writeBundle(opts) {
    const f = path.join(opts.dir, "sw.js");
    if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, "utf8").replaceAll("__BUILD__", Date.now().toString(36)));
  },
});

export default defineConfig({
  base: "./",
  plugins: [viteI18n(), react(), swVersion(), ...(single ? [viteSingleFile()] : [])],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: {
    outDir: single ? "dist-single" : "dist",
    target: "es2017",
    assetsInlineLimit: single ? 100000000 : 4096,
  },
});
