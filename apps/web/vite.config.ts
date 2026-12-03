import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import type { HtmlTagDescriptor } from "vite";

const require = createRequire(import.meta.url);
const configuredSite = process.env.VITE_SITE_URL;
const site = configuredSite ? new URL(configuredSite) : undefined;
if (site) {
  if (
    site.protocol !== "https:" ||
    site.username ||
    site.password ||
    site.search ||
    site.hash
  )
    throw new Error("VITE_SITE_URL must be an HTTPS site root.");
  if (!site.pathname.endsWith("/")) site.pathname += "/";
}

const notices = {
  "@fontsource-variable/inter": "LICENSE",
  "@fontsource-variable/space-grotesk": "LICENSE",
  "@fontsource-variable/jetbrains-mono": "LICENSE",
  react: "LICENSE",
  "react-dom": "LICENSE",
  "react-router": "LICENSE.md",
  "react-router-dom": "LICENSE.md",
  scheduler: "LICENSE",
  "lucide-react": "LICENSE",
  zod: "LICENSE",
  "@noble/hashes": "LICENSE",
  vite: "LICENSE.md",
};

export default defineConfig({
  base: "./",
  build: { assetsInlineLimit: 0 },
  plugins: [
    react(),
    {
      name: "production-content-security-policy",
      apply: "build",
      transformIndexHtml() {
        const tags: HtmlTagDescriptor[] = [
          {
            tag: "meta",
            attrs: {
              "http-equiv": "Content-Security-Policy",
              content:
                "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
            },
            injectTo: "head-prepend",
          },
        ];
        if (site) {
          const card = new URL("social-preview.png", site).href;
          const software = {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "GlitchMuseum",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web, Windows, macOS, Linux",
            url: site.href,
            description:
              "Compare recorded agent evidence and verify it against regression contracts.",
            offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
          };
          tags.push(
            { tag: "link", attrs: { rel: "canonical", href: site.href } },
            {
              tag: "script",
              attrs: { type: "application/ld+json" },
              children: JSON.stringify(software).replaceAll("<", "\\u003c"),
            },
            { tag: "meta", attrs: { property: "og:url", content: site.href } },
            { tag: "meta", attrs: { property: "og:image", content: card } },
            {
              tag: "meta",
              attrs: {
                property: "og:image:alt",
                content:
                  "GlitchMuseum shows a failed regression check from recorded evidence.",
              },
            },
            {
              tag: "meta",
              attrs: { name: "twitter:card", content: "summary_large_image" },
            },
            { tag: "meta", attrs: { name: "twitter:image", content: card } },
            {
              tag: "meta",
              attrs: {
                name: "twitter:image:alt",
                content:
                  "GlitchMuseum shows a failed regression check from recorded evidence.",
              },
            },
          );
        }
        return tags;
      },
      async generateBundle() {
        const { buildCatalogAssets } =
          await import("../../scripts/catalog-assets.mjs");
        for (const asset of await buildCatalogAssets(site)) {
          this.emitFile({ type: "asset", ...asset });
        }
        const licenses = Object.entries(notices).map(([name, file]) => {
          const license = require.resolve
            .paths(name)
            ?.map((root) => join(root, name, file))
            .find(existsSync);
          if (!license)
            throw new Error("Missing third-party license for " + name);
          return name + "\n\n" + readFileSync(license, "utf8");
        });
        const projectNotice = readFileSync(
          new URL("../../NOTICE", import.meta.url),
          "utf8",
        );
        const projectLicense = readFileSync(
          new URL("../../LICENSE", import.meta.url),
          "utf8",
        );
        this.emitFile({
          type: "asset",
          fileName: "third-party-licenses.txt",
          source: [projectNotice, projectLicense, ...licenses].join("\n\n"),
        });
      },
    },
  ],
  resolve: {
    alias: {
      "glitchmuseum-core": fileURLToPath(
        new URL("../../packages/core/src/index.ts", import.meta.url),
      ),
    },
  },
});
