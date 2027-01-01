/* Typeset a math piece in place.

     cd tools/writing && npm ci && cd ../..
     node tools/writing/build.mjs which-lane-correlations-are-real
     node tools/writing/build.mjs which-lane-correlations-are-real --check

   Two things in writing/<slug>/index.html are filled in from a source:

     <x-tex tex="\lambda">...</x-tex>              KaTeX; add `display` for a
                                                   line of its own
     <pre data-from="lanes.py" data-def="clean">   the named functions, copied
                                                   out of the script

   Readers get plain HTML and a stylesheet, no math library. --check changes
   nothing and fails if the page is out of date. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import katex from "katex";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const slug = process.argv[2];
if (!slug) { console.error("which piece? node tools/writing/build.mjs <slug>"); process.exit(1); }
const dir = path.join(root, "writing", slug);
const file = path.join(dir, "index.html");

const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* A top-level def runs until the next line that starts at the margin. */
function pick(source, names) {
  const lines = source.split("\n");
  return names.map((name) => {
    const at = lines.findIndex((l) => l.startsWith("def " + name + "("));
    if (at < 0) throw new Error("no function called " + name);
    let end = at + 1;
    while (end < lines.length && !/^\S/.test(lines[end])) end++;
    return lines.slice(at, end).join("\n").trimEnd();
  }).join("\n\n\n");
}

/* Comments and docstrings step back; nothing else is colored. */
const quiet = (code) => escape(code)
  .replace(/"""[\s\S]*?"""/g, (m) => "<i>" + m + "</i>")
  .replace(/(^|\s)(#.*)$/gm, (m, a, b) => a + "<i>" + b + "</i>");

const before = fs.readFileSync(file, "utf8");
let equations = 0, blocks = 0;
const after = before
  .replace(/<x-tex((?: display)?) tex="([^"]*)">[\s\S]*?<\/x-tex>/g, (_, display, tex) => {
    equations++;
    const html = katex.renderToString(unescape(tex), { displayMode: !!display, throwOnError: true, strict: "error" });
    return `<x-tex${display} tex="${tex}">${html}</x-tex>`;
  })
  .replace(/(<pre[^>]* data-from="([^"]+)" data-def="([^"]+)"[^>]*>)[\s\S]*?<\/pre>/g, (_, open, from, defs) => {
    blocks++;
    const source = fs.readFileSync(path.join(dir, from), "utf8");
    return `${open}<code>${quiet(pick(source, defs.split(" ")))}</code></pre>`;
  });

if (process.argv.includes("--check")) {
  if (after !== before) { console.error(`writing/${slug}/index.html is out of date. Run the build.`); process.exit(1); }
  console.log(`${equations} equations and ${blocks} code blocks are current`);
} else {
  fs.writeFileSync(file, after);
  console.log(`${equations} equations, ${blocks} code blocks`);
}
