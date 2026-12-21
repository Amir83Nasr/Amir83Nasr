import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");

const photoB64 = (await readFile(join(ROOT, "public", "profile.webp"))).toString("base64");
const fontRegularB64 = (
  await readFile(join(ROOT, "src", "assets", "fonts", "IRANYekanX-Regular.ttf"))
).toString("base64");
const fontBoldB64 = (
  await readFile(join(ROOT, "src", "assets", "fonts", "IRANYekanX-Bold.ttf"))
).toString("base64");
const fontBlackB64 = (
  await readFile(join(ROOT, "src", "assets", "fonts", "IRANYekanX-Black.ttf"))
).toString("base64");

function cardHtml({
  dir,
  lang,
  eyebrow,
  name,
  altName,
  roles,
  footerUrl,
  outputName: _outputName,
}) {
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "IRANYekanX";
    src: url(data:font/ttf;base64,${fontRegularB64}) format("truetype");
    font-weight: 400;
  }
  @font-face {
    font-family: "IRANYekanX";
    src: url(data:font/ttf;base64,${fontBoldB64}) format("truetype");
    font-weight: 700;
  }
  @font-face {
    font-family: "IRANYekanX";
    src: url(data:font/ttf;base64,${fontBlackB64}) format("truetype");
    font-weight: 900;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #1b1b21;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
    background-size: 40px 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "IRANYekanX", system-ui, -apple-system, sans-serif;
    padding: 36px;
  }
  .sheet {
    width: 100%;
    height: 100%;
    background: #f2efea;
    color: #222222;
    border-radius: 28px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
  }
  .banner {
    height: 58px;
    background: #222222;
    color: #f2efea;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 38px;
    font-size: 20px;
    font-weight: 700;
    direction: ltr;
  }
  .body {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 44px;
    padding: 36px 48px;
  }
  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .eyebrow {
    font-size: 19px;
    font-weight: 700;
    color: #194b85;
    letter-spacing: ${lang === "en" ? "0.06em" : "0"};
    text-transform: ${lang === "en" ? "uppercase" : "none"};
  }
  h1 {
    font-size: ${lang === "fa" ? "64px" : "60px"};
    font-weight: 900;
    line-height: ${lang === "fa" ? "1.18" : "1.04"};
    letter-spacing: ${lang === "en" ? "-0.02em" : "0"};
  }
  .alt {
    font-size: 26px;
    font-weight: 700;
    color: #55524d;
  }
  .roles {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
  }
  .pill {
    background: #222222;
    color: #f2efea;
    font-size: 20px;
    font-weight: 700;
    padding: 10px 20px;
    border-radius: 999px;
  }
  .pill.accent {
    background: #194b85;
  }
  .photo {
    width: 310px;
    height: 360px;
    flex: none;
    border-radius: 24px;
    border: 8px solid #222222;
    overflow: hidden;
    background: #222222;
  }
  .photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="banner">
      <span>@amir83nasr</span>
      <span>${footerUrl}</span>
    </div>
    <div class="body">
      <div class="content">
        <div class="eyebrow">${eyebrow}</div>
        <h1>${name}</h1>
        <div class="alt">${altName}</div>
        <div class="roles">
          ${roles.map((r, i) => `<span class="pill${i === 0 ? " accent" : ""}">${r}</span>`).join("")}
        </div>
      </div>
      <div class="photo">
        <img src="data:image/webp;base64,${photoB64}" alt="" />
      </div>
    </div>
  </div>
</body>
</html>`;
}

const TARGETS = [
  {
    dir: "ltr",
    lang: "en",
    eyebrow: "Interactive Resume · University of Tehran",
    name: "Amir Hossein<br/>Nasrollahi",
    altName: "امیرحسین نصراللهی",
    roles: ["Full Stack Web Developer", "UI/UX & Graphic Designer"],
    footerUrl: "amir83nasr.ir",
    outputName: "og-image-en.png",
  },
  {
    dir: "rtl",
    lang: "fa",
    eyebrow: "رزومه تعاملی · دانشگاه تهران",
    name: "امیرحسین<br/>نصراللهی",
    altName: "Amir Hossein Nasrollahi",
    roles: ["توسعه‌دهنده فول‌استک وب", "طراح UI/UX و گرافیک"],
    footerUrl: "amir83nasr.ir/fa",
    outputName: "og-image-fa.png",
  },
];

const browser = await chromium.launch();
try {
  for (const target of TARGETS) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(cardHtml(target), { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
    });
    const outPath = join(ROOT, "public", target.outputName);
    await page.screenshot({ path: outPath, type: "png" });
    await page.close();
    console.log(`OG image (${target.lang}) written to ${outPath}`);
  }
} finally {
  await browser.close();
}
