import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { runnerImport } from "vite-plus";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");

const { module: localesMod } = await runnerImport("./src/data/locales.ts");
const { module: seoMod } = await runnerImport("./src/data/seo.ts");

const { LOCALES } = localesMod;
const { SEO_BY_LANG, SITE_URL, buildJsonLd } = seoMod;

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
    `<link rel="manifest" href="/site.webmanifest" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.personName)}" />`,
    `<meta property="og:locale" content="${escapeHtml(meta.ogLocale)}" />`,
    `<meta property="og:locale:alternate" content="${escapeHtml(meta.ogLocaleAlternate)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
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

/**
 * Generates semantic HTML placed inside `#root` before React hydrates/mounts.
 * Crawlers and link previewers read complete bilingual resume content without
 * executing JavaScript, while browsers immediately replace `#root` with the
 * interactive React application.
 */
function renderStaticFallback(meta, locale) {
  const { profile, about, skillGroups, experiences, educations, certifications, projectPages } =
    locale;

  const altNameLabel =
    meta.lang === "fa"
      ? "Amir Hossein Nasrollahi (Amirhossein Nasrollahi · Amir83Nasr)"
      : "امیرحسین نصراللهی (امیر حسین نصراللهی · Amir83Nasr)";

  const rolesHtml = profile.roles.map((role) => `<li>${escapeHtml(role)}</li>`).join("");
  const aboutHtml = about.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  const skillsHtml = skillGroups
    .map(
      (group) =>
        `<h3>${escapeHtml(group.label)}</h3><ul>${group.items
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("")}</ul>`,
    )
    .join("");
  const experiencesHtml = experiences
    .map(
      (exp) =>
        `<li><strong>${escapeHtml(exp.title)}</strong> — ${escapeHtml(exp.subtitle)}${
          exp.period ? ` (${escapeHtml(exp.period)})` : ""
        }${exp.note ? ` · ${escapeHtml(exp.note)}` : ""}</li>`,
    )
    .join("");
  const educationsHtml = educations
    .map(
      (edu) =>
        `<li><strong>${escapeHtml(edu.title)} ${escapeHtml(edu.field)}</strong> — ${escapeHtml(
          edu.university,
        )} (${escapeHtml(edu.period)})</li>`,
    )
    .join("");
  const certsHtml = certifications
    .map(
      (cert) =>
        `<li><strong>${escapeHtml(cert.title)}</strong> — ${escapeHtml(cert.instructor)}${
          cert.provider ? `, ${escapeHtml(cert.provider)}` : ""
        }</li>`,
    )
    .join("");
  const projectsHtml = projectPages
    .flatMap((page) => page.projects)
    .map(
      (project) =>
        `<article><h3><a href="${escapeHtml(project.url)}">${escapeHtml(
          project.name,
        )}</a></h3><p><strong>${escapeHtml(project.tagline)}</strong></p><p>${escapeHtml(
          project.description,
        )}</p><p>${escapeHtml(project.stack.join(" · "))}</p></article>`,
    )
    .join("");

  return `<main dir="${meta.dir}" lang="${meta.lang}">
      <header>
        <h1>${escapeHtml(meta.personName)}</h1>
        <p>${escapeHtml(altNameLabel)}</p>
        <ul>${rolesHtml}</ul>
        <p>
          <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a> ·
          <a href="${escapeHtml(profile.githubUrl)}">GitHub</a> ·
          <a href="${escapeHtml(profile.telegramUrl)}">Telegram</a> ·
          <a href="${escapeHtml(meta.pdfUrl)}">PDF</a> ·
          <a href="${escapeHtml(meta.switchPath)}">${escapeHtml(meta.switchLabel)}</a>
        </p>
        <img src="/${escapeHtml(profile.photoWebp)}" alt="${escapeHtml(
          meta.imageAlt,
        )}" width="900" height="900" />
      </header>
      <section>
        <h2>${escapeHtml(locale.strings.intro.aboutTitle)}</h2>
        ${aboutHtml}
      </section>
      <section>
        <h2>${escapeHtml(locale.strings.intro.skillsTitle)}</h2>
        ${skillsHtml}
      </section>
      <section>
        <h2>${escapeHtml(locale.strings.experience.experiencesTitle)}</h2>
        <ul>${experiencesHtml}</ul>
      </section>
      <section>
        <h2>${escapeHtml(locale.strings.experience.educationsTitle)}</h2>
        <ul>${educationsHtml}</ul>
      </section>
      <section>
        <h2>${escapeHtml(locale.strings.experience.certificationsTitle)}</h2>
        <ul>${certsHtml}</ul>
      </section>
      <section>
        <h2>${escapeHtml(locale.strings.rail.projectsLabel)}</h2>
        ${projectsHtml}
      </section>
    </main>`;
}

function buildPageHtml(template, lang) {
  const meta = SEO_BY_LANG[lang];
  const locale = LOCALES[lang];

  let html = template.replace(/<html\s+lang="[^"]*"/, `<html lang="${meta.lang}"`);

  // Replace the SEO head block between the markers with the locale-specific head tags.
  const seoBlockRe = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
  if (!seoBlockRe.test(html)) {
    throw new Error("Missing <!-- SEO:START --> / <!-- SEO:END --> markers in dist/index.html");
  }
  html = html.replace(
    seoBlockRe,
    `<!-- SEO:START -->\n    ${renderHeadTags(meta, locale)}\n    <!-- SEO:END -->`,
  );

  // Inject complete semantic HTML inside #root for non-JS crawlers.
  const rootRe = /<div id="root"><\/div>/;
  if (!rootRe.test(html)) {
    throw new Error('Could not find empty <div id="root"></div> in dist/index.html');
  }
  html = html.replace(rootRe, `<div id="root">${renderStaticFallback(meta, locale)}</div>`);

  return html;
}

const template = await readFile(join(DIST, "index.html"), "utf8");

// Write English root page.
const enHtml = buildPageHtml(template, "en");
await writeFile(join(DIST, "index.html"), enHtml, "utf8");

// Write Persian page at /fa/index.html.
const faDir = join(DIST, "fa");
await mkdir(faDir, { recursive: true });
const faHtml = buildPageHtml(template, "fa");
await writeFile(join(faDir, "index.html"), faHtml, "utf8");

console.log("SEO pages generated: dist/index.html (en), dist/fa/index.html (fa)");
