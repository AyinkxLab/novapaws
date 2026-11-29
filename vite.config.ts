import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  // Set VITE_BASE when the app is served from a sub-path, e.g. /novapaws/ on GitHub Pages.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
});
