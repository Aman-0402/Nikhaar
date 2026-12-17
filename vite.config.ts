import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site under /Nikhaar/.
  base: command === "build" ? "/Nikhaar/" : "/",
  plugins: [react(), tailwindcss()],
  server: { port: 5184 },
}));
