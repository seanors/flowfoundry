import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { defineConfig } from "vite";

// Outlook only loads add-ins over HTTPS. `npm run certs` installs a trusted localhost cert.
const certDir = join(homedir(), ".office-addin-dev-certs");
const https = existsSync(join(certDir, "localhost.crt"))
  ? { cert: readFileSync(join(certDir, "localhost.crt")), key: readFileSync(join(certDir, "localhost.key")) }
  : undefined;

export default defineConfig({
  root: "src/taskpane",
  publicDir: resolve(import.meta.dirname, "public"),
  envDir: resolve(import.meta.dirname),
  server: { port: 3000, strictPort: true, https },
  build: {
    outDir: resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: { input: { taskpane: resolve(import.meta.dirname, "src/taskpane/taskpane.html") } },
  },
  test: { root: import.meta.dirname, include: ["tests/**/*.test.ts"] },
} as never);
