import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// GitHub Pages deploys the site under /<repo-name>/; the workflow injects
// VITE_BASE so the same code works for a monorepo push or a standalone
// website-only repository. Locally, unset VITE_BASE serves from "/".
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
