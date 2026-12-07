import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    rollupOptions: {
      input: {
        main: "index.html",
        menu: "menu/index.html",
        reserve: "reserve/index.html",
      },
    },
  },
});
