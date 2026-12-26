import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import { varlockVitePlugin } from "@varlock/vite-integration"
import viteReact from "@vitejs/plugin-react"
import { nitro } from "nitro/vite"
import { defineConfig } from "vite"

/**
 * Vite 8 configuration for TanStack Start with Varlock environment validation,
 * native TypeScript path aliases, Tailwind CSS v4, Nitro server runtime, and React 19.
 */
export default defineConfig({
   server: {
      port: 3000,
   },
   resolve: {
      tsconfigPaths: true,
   },
   plugins: [
      varlockVitePlugin({ ssrInjectMode: "resolved-env" }),
      tailwindcss(),
      tanstackStart(),
      nitro(),
      viteReact(),
   ],
})
