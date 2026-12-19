import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const OUTPUT = join(ROOT, "public", "Amir Hossein Nasrollahi Resume.pdf");

const MIME = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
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
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
  });
  await page.pdf({
    path: OUTPUT,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });

  // Chromium stamps the current time into the PDF metadata. Pin it to a fixed
  // same-length value so unchanged resumes produce byte-identical files (and CI
  // only commits the PDF when the rendered content actually changed).
  const pdf = await readFile(OUTPUT, "latin1");
  const normalized = pdf
    .replace(/\/CreationDate \(D:[^)]*\)/g, "/CreationDate (D:20000101000000+00'00')")
    .replace(/\/ModDate \(D:[^)]*\)/g, "/ModDate (D:20000101000000+00'00')");
  await writeFile(OUTPUT, Buffer.from(normalized, "latin1"));

  console.log(`PDF written to ${OUTPUT}`);
} finally {
  await browser.close();
  server.close();
}
