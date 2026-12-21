import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createServer, runnerImport } from "vite-plus";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");

const { module: localesMod } = await runnerImport("./src/data/locales.ts");
const { module: seoMod } = await runnerImport("./src/data/seo.ts");

const { LOCALES } = localesMod;
const { SEO_BY_LANG, SITE_NAME, SITE_URL, buildJsonLd } = seoMod;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeJsonForScript(data) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function renderHeadTags(meta, locale) {
  const jsonLd = buildJsonLd(meta.lang, locale);
  return [
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`,
    `<meta name="author" content="${escapeHtml(meta.personName)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(`${SITE_URL}/`)}" />`,
    `<link rel="alternate" hreflang="fa" href="${escapeHtml(`${SITE_URL}/fa/`)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(`${SITE_URL}/`)}" />`,
    `<link rel="icon" href="/favicon.ico" sizes="48x48" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`,
    `<meta name="application-name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="apple-mobile-web-app-title" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${escapeHtml(meta.ogLocale)}" />`,
    `<meta property="og:locale:alternate" content="${escapeHtml(meta.ogLocaleAlternate)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta property="og:image:type" content="${escapeHtml(meta.ogImageType)}" />`,
    `<meta property="og:image:width" content="${meta.ogImageWidth}" />`,
    `<meta property="og:image:height" content="${meta.ogImageHeight}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<meta property="profile:first_name" content="${escapeHtml(meta.givenName)}" />`,
    `<meta property="profile:last_name" content="${escapeHtml(meta.familyName)}" />`,
    `<meta property="profile:username" content="Amir83Nasr" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.ogTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<script type="application/ld+json">${escapeJsonForScript(jsonLd)}</script>`,
    `<title>${escapeHtml(meta.title)}</title>`,
  ].join("\n    ");
}

const IRANYEKAN_WEIGHTS = {
  Regular: 400,
  Medium: 500,
  DemiBold: 600,
  Bold: 700,
  ExtraBold: 800,
  Black: 900,
};

// Font files are emitted by Vite with content hashes; preload the ones the locale
// renders with so text paints in its final typeface on the first frame.
// Persian inlines its fonts instead (see renderInlineFonts).
function renderFontPreloads(lang, assetNames) {
  if (lang === "fa") return "";
  const fonts = assetNames
    .filter((name) => name.startsWith("Jaro-latin-") && name.endsWith(".woff2"))
    .sort();
  return fonts
    .map(
      (name) =>
        `<link rel="preload" href="/assets/${escapeHtml(name)}" as="font" type="font/woff2" crossorigin />`,
    )
    .join("\n    ");
}

// Persian uses six weights, and even preloaded they arrive late enough to show a
// visible font swap. Embedding the subset woff2 files as data URIs in the page
// makes them available before the first paint, with zero font requests.
async function renderInlineFonts(lang, assetNames) {
  if (lang !== "fa") return "";
  const faces = [];
  for (const name of assetNames) {
    const match = /^IRANYekanX-([A-Za-z]+)-.+\.woff2$/.exec(name);
    if (!match || !(match[1] in IRANYEKAN_WEIGHTS)) continue;
    const data = await readFile(join(DIST, "assets", name));
    const weight = IRANYEKAN_WEIGHTS[match[1]];
    faces.push(
      `@font-face{font-family:"IRANYekanX Embedded";src:url(data:font/woff2;base64,${data.toString("base64")}) format("woff2");font-weight:${weight};font-style:normal;font-display:block}`,
    );
  }
  faces.sort();
  const stack = '"IRANYekanX Embedded", system-ui, -apple-system, sans-serif';
  return `<style>
    ${faces.join("\n    ")}
    :root{--font-ui-fa:${stack}}
  </style>`;
}

async function buildPageHtml(template, lang, appMarkup, assetNames) {
  const meta = SEO_BY_LANG[lang];
  const locale = LOCALES[lang];
  const dir = locale.dir;

  let html = template.replace(
    /<html\s+lang="[^"]*"[^>]*>/,
    `<html lang="${meta.lang}" dir="${dir}" translate="no" class="notranslate" data-lang="${meta.lang}">`,
  );

  // Replace the SEO head block between the markers with the locale-specific head tags.
  const seoBlockRe = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
  if (!seoBlockRe.test(html)) {
    throw new Error("Missing <!-- SEO:START --> / <!-- SEO:END --> markers in dist/index.html");
  }
  html = html.replace(
    seoBlockRe,
    `<!-- SEO:START -->\n    ${renderHeadTags(meta, locale)}\n    <!-- SEO:END -->`,
  );

  const preloads = renderFontPreloads(lang, assetNames);
  if (preloads) {
    html = html.replace(
      '<meta name="theme-color" content="#1b1b21" />',
      `<meta name="theme-color" content="#1b1b21" />\n    ${preloads}`,
    );
  }

  const inlineFonts = await renderInlineFonts(lang, assetNames);
  if (inlineFonts) {
    html = html.replace("</head>", `    ${inlineFonts}\n  </head>`);
  }

  // Inject the prerendered application so the first paint has the full layout and
  // content instead of an empty shell waiting for JavaScript.
  const rootRe = /<div id="root"><\/div>/;
  if (!rootRe.test(html)) {
    throw new Error('Could not find empty <div id="root"></div> in dist/index.html');
  }
  html = html.replace(rootRe, () => `<div id="root">${appMarkup}</div>`);

  return html;
}

const template = await readFile(join(DIST, "index.html"), "utf8");
const assetNames = await readdir(join(DIST, "assets"));

const vite = await createServer({
  root: ROOT,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true },
});

let rendered;
try {
  const serverEntry = await vite.ssrLoadModule("/src/entry-server.tsx");
  rendered = {
    en: serverEntry.render("en"),
    fa: serverEntry.render("fa"),
  };
} finally {
  await vite.close();
}

// Write English root page.
const enHtml = await buildPageHtml(template, "en", rendered.en, assetNames);
await writeFile(join(DIST, "index.html"), enHtml, "utf8");

// Write Persian page at /fa/index.html.
const faDir = join(DIST, "fa");
await mkdir(faDir, { recursive: true });
const faHtml = await buildPageHtml(template, "fa", rendered.fa, assetNames);
await writeFile(join(faDir, "index.html"), faHtml, "utf8");

console.log("Prerendered pages generated: dist/index.html (en), dist/fa/index.html (fa)");
