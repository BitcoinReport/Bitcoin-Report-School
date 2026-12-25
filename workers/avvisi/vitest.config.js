import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";

// Segreti FINTI, solo per i test (in produzione si usano `wrangler secret put`).
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.toml" },
      miniflare: {
        bindings: {
          FORM_KEY: "test-form-key",
          UNSUB_KEY: "test-unsub-key",
          EXPORT_TOKEN: "test-export-token",
          ACCESS_AUD: "test-aud",
          ACCESS_TEAM_DOMAIN: "team.example.cloudflareaccess.com",
        },
      },
    }),
  ],
  test: { include: ["test/**/*.test.js"] },
});
