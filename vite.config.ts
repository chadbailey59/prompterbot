import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { resolve } from "path"

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    open: true,
  },
  preview: {
    allowedHosts: ["apollo.seahorse-peacock.ts.net"],
  },
  resolve: {
    alias: {
      bulma: resolve(__dirname, "node_modules/bulma/bulma.sass"),
    },
  },
})
