// WCAG 2.x contrast of every color pair site/model/model.css introduces, on the flat
// lab.css paper (the grain overlay darkens the paper slightly; it is ignored here).
// Translucent colors are composited over what they sit on first.
// Usage: node scripts/contrast_model.mjs   (exit 1 if any pair misses its target)

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const over = (rgb, a, under) => rgb.map((c, i) => c * a + under[i] * (1 - a));
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const show = (rgb) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");

const INK = hex("#141414"), PAPER = hex("#eeede9"), FIELD = hex("#f7f6f3"), BAR = hex("#e2e1dc");
const BAD = hex("#9e1b1b"), BLUE = hex("#002fa7"), FOCUS = hex("#00237d"), HIST = hex("#3f5cbf"), WHITE = hex("#ffffff");
const muted = (bg) => over(INK, 0.72, bg);
const CHANGED = over(BLUE, 0.05, PAPER);           // .mb-row.is-changed
const NOTICE = over(BLUE, 0.08, PAPER);            // .mb-notice
const COPYHOVER = over(INK, 0.07, BAR);            // .mb-copy:hover
const BORDER = (bg) => over(INK, 0.6, bg);         // input and select borders

const TEXT = 4.5, UI = 3.0;
const pairs = [
  ["ink text on paper", INK, PAPER, TEXT],
  ["ink text in a field", INK, FIELD, TEXT],
  ["muted text (labels, hints, units) on paper", muted(PAPER), PAPER, TEXT],
  ["muted placeholder and disabled text in a field", muted(FIELD), FIELD, TEXT],
  ["ink text on a changed row", INK, CHANGED, TEXT],
  ["muted text on a changed row", muted(CHANGED), CHANGED, TEXT],
  ["error text on paper", BAD, PAPER, TEXT],
  ["error text on a changed row", BAD, CHANGED, TEXT],
  ["ink text on the notice", INK, NOTICE, TEXT],
  ["run button text", PAPER, INK, TEXT],
  ["run button text, hover", WHITE, BLUE, TEXT],
  ["status text on the run bar", INK, BAR, TEXT],
  ["error status on the run bar", BAD, BAR, TEXT],
  ["copy button text, hover", INK, COPYHOVER, TEXT],
  ["focus ring on paper", FOCUS, PAPER, UI],
  ["focus ring on the run bar", FOCUS, BAR, UI],
  // The ring is offset 2px from the run button, so it sits on the run bar (the pair above).
  ["field border on paper", BORDER(PAPER), PAPER, UI],
  ["field border against the field", BORDER(PAPER), FIELD, UI],
  ["error border against the field", BAD, FIELD, UI],
  ["histogram bar on paper", HIST, PAPER, UI],
  ["estimate dot and interval on paper", BLUE, PAPER, UI],
  ["copy button border on the run bar", BORDER(BAR), BAR, UI],
];

let bad = 0;
for (const [name, fg, bg, need] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= need;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${r.toFixed(2).padStart(6)}:1  (needs ${need}:1)  ${name}  [${show(fg)} on ${show(bg)}]`);
}
process.exit(bad ? 1 : 0);
