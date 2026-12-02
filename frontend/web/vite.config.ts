import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: "Kiddo Quest",
          short_name: "Kiddo Quest",
          display: "standalone",
          background_color: "#fffdf5",
          theme_color: "#1e3a8a",
          icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
        },
        workbox: { navigateFallbackDenylist: [/^\/api/, /^\/health$/] },
      }),
    ],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        // The browser only ever talks to Express.
        "/api": {
          target: env.API_PROXY_TARGET || "http://127.0.0.1:3001",
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
