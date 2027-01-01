import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// Project pages are served from /habit-grid/ on GitHub Pages.
export default defineConfig({
  base: "/habit-grid/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: "@logic", replacement: path.resolve(rootDir, "logic.js") },
      { find: "@", replacement: path.resolve(rootDir, "src") },
    ],
  },
});
