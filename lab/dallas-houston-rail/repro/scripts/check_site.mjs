// Headless check of the lab pages: console errors, horizontal overflow, screenshots.
// Usage: node check_site.mjs <site root> <output dir>   (needs playwright-core and Chrome; run unsandboxed)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
const ROOT = process.argv[2], OUT = process.argv[3];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0].split("#")[0]);
  let f = path.join(ROOT, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, r));
const base = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome-stable", args: ["--no-sandbox"] });
const pages = [
  ["lab", "/lab/"], ["study", "/lab/dallas-houston-rail/"], ["paper", "/lab/dallas-houston-rail/paper.html"],
  ["appendix", "/lab/dallas-houston-rail/appendix.html"], ["brainlab", "/brain/#/lab"], ["brainold", "/brain/#/opinions/002"],
  ["writing", "/writing/vibe-coding-is-a-skill-issue/"], ["home", "/"], ["model", "/lab/dallas-houston-rail/model/"],
];
for (const [w, h, tag] of [[1280, 900, "d"], [390, 844, "m"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  for (const [name, url] of pages) {
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.text()); });
    page.on("pageerror", e => errs.push("PAGEERROR " + e.message));
    await page.goto(base + url, { waitUntil: "networkidle" }).catch(e => errs.push("GOTO " + e.message));
    await page.waitForTimeout(name === "model" ? 8000 : 1500);
    const final = page.url().replace(base, "");
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    await page.screenshot({ path: `${OUT}/${name}-${tag}.png`, fullPage: !name.startsWith("brain") && name !== "home" });
    console.log(tag, name, "->", final, "scrollWidth", sw, errs.length ? "ERR " + errs.join(" | ") : "ok");
    await page.close();
  }
  await ctx.close();
}
await browser.close();
srv.close();
