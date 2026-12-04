import { createRegistry } from "glitchmuseum-core";
import { readCatalog } from "./catalog.mjs";

function escape(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

export async function buildCatalogAssets(site) {
  const { bundles, packs } = await readCatalog();
  const assets = [
    {
      fileName: "registry.json",
      source: JSON.stringify(createRegistry(bundles, packs), null, 2) + "\n",
    },
  ];
  if (!site) return assets;

  if (site.pathname === "/") {
    assets.push(
      {
        fileName: "robots.txt",
        source:
          "User-agent: *\nAllow: /\nSitemap: " +
          new URL("sitemap.xml", site).href +
          "\n",
      },
      {
        fileName: "glitchmuseum/index.html",
        source: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; base-uri 'none'; form-action 'none'">
  <meta name="robots" content="noindex,follow">
  <title>GlitchMuseum has moved</title>
  <link rel="canonical" href="${escape(site.href)}">
  <script src="/glitchmuseum/redirect.js" defer></script>
</head>
<body><main><h1>GlitchMuseum has moved</h1><p><a href="/">Open GlitchMuseum</a></p></main></body>
</html>
`,
      },
      {
        fileName: "glitchmuseum/redirect.js",
        source: [
          'const target = new URL("/", window.location.origin);',
          "target.search = window.location.search;",
          "target.hash = window.location.hash;",
          "window.location.replace(target.href);",
          "",
        ].join("\n"),
      },
    );
  }

  const urls = [site.href];
  for (const { exhibit } of bundles) {
    const file = "cases/" + exhibit.slug + "/";
    const canonical = new URL(file, site).href;
    urls.push(canonical);
    const title = exhibit.title + " · GlitchMuseum";
    const source = escape(exhibit.sourceType.replaceAll("-", " "));
    assets.push({
      fileName: file + "index.html",
      source: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(exhibit.summary)}">
  <link rel="canonical" href="${escape(canonical)}">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(exhibit.summary)}">
  <meta property="og:image" content="${escape(new URL("social-preview.png", site).href)}">
  <link rel="stylesheet" href="../../cases/catalog.css">
</head>
<body>
  <header><a href="../../">GlitchMuseum</a> <a href="../../#/museum">Museum</a></header>
  <main>
    <p>${escape(exhibit.id)} · ${source} · ${escape(exhibit.category)}</p>
    <h1>${escape(exhibit.title)}</h1>
    <p>${escape(exhibit.summary)}</p>
    <p><a href="../../#/museum/${escape(exhibit.slug)}">Open the interactive exhibit</a></p>
    <h2>Expected behavior</h2>
    <p>${escape(exhibit.expectedBehavior)}</p>
    <h2>Observed behavior</h2>
    <p>${escape(exhibit.observedBehavior)}</p>
    <h2>Mitigation</h2>
    <p>${escape(exhibit.mitigation)}</p>
    <h2>Evidence credits</h2>
    <p>${escape(exhibit.attribution)}</p>
  </main>
</body>
</html>
`,
    });
  }
  assets.push({
    fileName: "cases/catalog.css",
    source:
      "body{font:1.05rem/1.65 system-ui,sans-serif;color:#18181b;background:#faf9f7;margin:auto;max-width:48rem;padding:1.5rem}header{display:flex;gap:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid #aaa}a{color:#2438a1}h1,h2{line-height:1.2}main{overflow-wrap:anywhere}",
  });
  assets.push({
    fileName: "sitemap.xml",
    source: [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((url) => `  <url><loc>${escape(url)}</loc></url>`),
      "</urlset>",
      "",
    ].join("\n"),
  });
  return assets;
}
