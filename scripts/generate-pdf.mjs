import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");

const TARGETS = [
  {
    lang: "en",
    output: join(ROOT, "public", "Amir Hossein Nasrollahi Resume EN.pdf"),
  },
  {
    lang: "fa",
    output: join(ROOT, "public", "Amir Hossein Nasrollahi Resume FA.pdf"),
  },
];

const MIME = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

// Serve the production build so the PDF matches exactly what visitors see.
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const filePath = normalize(join(DIST, pathname));
    if (filePath !== DIST && !filePath.startsWith(DIST + sep)) {
      response.writeHead(403).end();
      return;
    }
    const body = await readFile(
      filePath.endsWith(sep) ? join(filePath, "index.html") : filePath,
    ).catch(() => readFile(join(DIST, "index.html")));
    const type = MIME[extname(filePath)] ?? "text/html";
    response.writeHead(200, { "content-type": type }).end(body);
  } catch {
    response.writeHead(500).end();
  }
});

await new Promise((done) => server.listen(0, "127.0.0.1", done));
const { port } = server.address();

const browser = await chromium.launch();
try {
  for (const target of TARGETS) {
    const context = await browser.newContext({ serviceWorkers: "block" });
    await context.addInitScript((lang) => {
      try {
        localStorage.setItem("resume-lang", lang);
      } catch {
        // Storage unavailable.
      }
    }, target.lang);

    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.waitForFunction(
      (lang) => document.documentElement.dataset.lang === lang,
      target.lang,
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
    });
    await page.pdf({
      path: target.output,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    await context.close();

    // Chromium stamps the current time into the PDF metadata. Pin it to a fixed
    // same-length value so unchanged resumes produce byte-identical files (and CI
    // only commits the PDF when the rendered content actually changed).
    const pdf = await readFile(target.output, "latin1");
    const normalized = pdf
      .replace(/\/CreationDate \(D:[^)]*\)/g, "/CreationDate (D:20000101000000+00'00')")
      .replace(/\/ModDate \(D:[^)]*\)/g, "/ModDate (D:20000101000000+00'00')");
    await writeFile(target.output, Buffer.from(normalized, "latin1"));

    console.log(`PDF (${target.lang}) written to ${target.output}`);
  }
} finally {
  await browser.close();
  server.close();
}
