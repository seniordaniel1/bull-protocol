import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Bull Protocol",
        short_name: "Bull",
        description: "Evidence-based training, progression, and phase coach",
        theme_color: "#0D0E11",
        background_color: "#0D0E11",
        display: "standalone",
        orientation: "portrait",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Don't cache the coach API; everything else works offline.
        navigateFallbackDenylist: [/^\/\.netlify\/functions\//],
      },
    }),
  ],
});
