/*
 * The model in your browser: the page script. Builds the inputs, funding and ledger
 * panels from spec.json, g10spec.json and ledger.js, keeps every setting in the URL
 * hash, and runs the model in worker.js so the page stays responsive.
 *
 * URL state. The hash is "#c=" followed by base64url(JSON) of only the settings that
 * differ from the study's defaults:
 *   {v: 1, s: "S2", f: 150, r: 0.031, n: 50000, sd: 7, ov: 0,
 *    p:  {input: [dist, ...args]},      model inputs
 *    fp: {input: [dist, ...args]},      funding inputs
 *    lp: {input: [dist, ...args]},      ledger inputs
 *    m:  {grant: 0, rrif: 0, pab: 0},   non-tax mechanisms switched off
 *    t:  {grocery_pct: 1, gasoline_pct: 0, corridor_only: 1, franchise_pct: 0, payroll_pct: 0.5}}
 * The hash is untrusted input: anything unknown, malformed or out of range is dropped,
 * the default is kept, and the page says what it ignored.
 */
import { checkDist } from "./engine.js";
import { fundingParams, taxYields } from "./funding.js";
import { LEDGER_SPEC } from "./ledger.js";

// ------------------------------------------------------------------ helpers

const $ = (id) => document.getElementById(id);

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c.nodeType ? c : String(c));
  return el;
}

const SVGNS = "http://www.w3.org/2000/svg";
function s(tag, attrs, text) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

const nf = (d) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
function fx(x, d = 2) { return Number.isFinite(x) ? nf(d).format(x) : "n/a"; }
function fpct(p) {
  if (!Number.isFinite(p)) return "n/a";
  const v = p * 100;
  if (v === 0) return "0%";
  if (v < 0.1) return nf(3).format(v) + "%";
  if (v < 1) return nf(2).format(v) + "%";
  // Never round a share below 100% up to 100%: show it truncated to the digit that differs.
  if (v < 100 && nf(1).format(v) === "100.0") return nf(3).format(Math.floor(v * 1000) / 1000) + "%";
  return nf(1).format(v) + "%";
}
function fse(se) {
  const v = se * 100;
  if (!(v > 0)) return "0";
  return Number(v.toPrecision(2)).toString();
}
/** Monte Carlo error of a share of n draws; when no draw (or every draw) passes, the rule-of-three bound. */
function mcText(p, se, n) {
  const k = Math.round(p * n);
  if (k === 0) return `no draw passed; 95% upper bound ${fpct(3 / n)}`;
  if (k === n) return `every draw passed; 95% lower bound ${fpct(1 - 3 / n)}`;
  return `standard error ${fse(se)} points`;
}
function fiv(sm, d) { return `${fx(sm.hdi_lo, d)} to ${fx(sm.hdi_hi, d)}`; }
function isFamily(d) { return typeof d === "string" && Object.prototype.hasOwnProperty.call(FAMILIES, d); }
function round6(x) { return Number(Number(x).toPrecision(6)); }
function short(str, n = 40) { str = String(str); return str.length > n ? str.slice(0, n) + "..." : str; }

// ------------------------------------------------------------------ constants

const FAMILIES = {
  fixed: { label: "fixed value", args: ["value"] },
  uniform: { label: "uniform", args: ["low", "high"] },
  normal: { label: "normal", args: ["mean", "sd"] },
  truncnormal: { label: "truncated normal", args: ["mean", "sd", "lower bound", "upper bound"] },
  lognormal_q: { label: "lognormal (5th, 95th)", args: ["5th percentile", "95th percentile"] },
  beta: { label: "beta", args: ["alpha", "beta"] },
  triangular: { label: "triangular", args: ["low", "most likely", "high"] },
};

const GROUPS = [
  ["Market and demand", ["air_od_2025", "air_fare", "car_trips_2025", "market_growth", "car_div_share", "induced_share",
    "ref_fare", "fare_elasticity", "ramp"]],
  ["Service", ["route_miles", "rail_time_h", "access_penalty_h", "seats_per_train", "max_load_factor", "min_trains_day_dir"]],
  ["Capital and schedule", ["capex_estimate_b", "capex_overrun", "construction_share", "civil_life", "trainset_cost_m",
    "trainset_life", "start_lag", "build_years", "value_capture_pv_b"]],
  ["Operating cost and other revenue", ["om_infra_per_mile_m", "om_train_mile", "om_per_pax", "ancillary_share"]],
  ["Finance", ["wacc_real", "ops_years_fin"]],
  ["Social test", ["social_rate", "ops_years_soc", "car_occupancy", "crash_cost_per_vmt", "road_miles", "wider_benefit_share"]],
  ["Energy and emissions", ["kwh_per_seat_km", "grid_kg_co2_mwh", "gasoline_kg_co2_gal", "jet_kg_co2_gal", "power_price_mwh",
    "car_mpg", "gasoline_price", "jet_gal_per_pax"]],
];

const NOTES = {
  trainset_life: "The model reads only one value of this input for every draw, so it can only be fixed here. It must be at least 1.",
  ref_fare: "The fare in S1 when the fare box above is blank. S2 uses the sponsor's fare instead.",
  social_rate: "The social discount rate box above sets this input to a fixed value.",
};

const MECHS = [
  { key: "grant", label: "A federal grant, paid at mid-construction", params: ["grant_prob", "grant_award_b"] },
  { key: "rrif", label: "A federal RRIF loan at the Treasury rate (the interest saved)", params: ["rrif_loan_b", "rrif_rate_real", "rrif_term"] },
  { key: "pab", label: "Tax-exempt private activity bonds (the interest saved)", params: ["pab_b", "pab_saving_share"] },
];
const MECH_LABEL = { grant: "Federal grant", rrif: "RRIF loan saving", pab: "Private activity bond saving",
  grocery: "Grocery sales tax", gasoline: "Gasoline sales tax", franchise: "Franchise tax surcharge", payroll: "Payroll tax, two metros" };

const TAXES = [
  { key: "grocery_pct", tax: "grocery", label: "Statewide sales tax on groceries, %", max: 10, ref: "grocery_state" },
  { key: "gasoline_pct", tax: "gasoline", label: "Statewide sales tax on gasoline, %", max: 10, ref: "gasoline_state" },
  { key: "franchise_pct", tax: "franchise", label: "Surcharge on the franchise tax, % of that tax", max: 200, ref: "franchise_surcharge" },
  { key: "payroll_pct", tax: "payroll", label: "Payroll tax in the Dallas-Fort Worth and Houston metros, %", max: 5, ref: "payroll_trimet" },
];

const DEFAULTS = { structure: "S1", fare: null, n: 20000, seed: 20261202, overrun: true,
  mech: { grant: true, rrif: true, pab: true },
  taxes: { grocery_pct: 0, gasoline_pct: 0, corridor_only: false, franchise_pct: 0, payroll_pct: 0 } };
const N_CHOICES = [5000, 20000, 50000];
const HASH_MAX = 32000;
// Inputs the engine reads once for the whole run (engine.js: int(d["trainset_life"][0])). A
// distribution would move every draw together, which the Monte Carlo error cannot show.
const FIXED_ONLY = new Set(["trainset_life"]);

// ------------------------------------------------------------------ distribution helpers

function moments(dist, a) {
  switch (dist) {
    case "fixed": return { c: a[0], s: 0 };
    case "uniform": return { c: (a[0] + a[1]) / 2, s: (a[1] - a[0]) / Math.sqrt(12) };
    case "normal": return { c: a[0], s: a[1] };
    case "truncnormal": return { c: Math.min(Math.max(a[0], a[2]), a[3]), s: a[1] };
    case "lognormal_q": return { c: Math.sqrt(a[0] * a[1]), s: (a[1] - a[0]) / (2 * 1.6448536) };
    case "beta": { const t = a[0] + a[1]; return { c: a[0] / t, s: Math.sqrt(a[0] * a[1] / (t * t * (t + 1))) }; }
    case "triangular": {
      const [l, m, r] = a;
      return { c: (l + m + r) / 3, s: Math.sqrt((l * l + m * m + r * r - l * m - l * r - m * r) / 18) };
    }
    default: return { c: NaN, s: NaN };
  }
}

/** Arguments for a newly chosen family, centered and spread like the old ones. */
function seedArgs(dist, c, sd) {
  if (!Number.isFinite(c)) c = 1;
  if (!(sd > 0)) sd = Math.abs(c) * 0.1 || 0.1;
  let a;
  switch (dist) {
    case "fixed": a = [c]; break;
    case "uniform": a = [c - sd * Math.sqrt(3), c + sd * Math.sqrt(3)]; break;
    case "normal": a = [c, sd]; break;
    case "truncnormal": a = [c, sd, c - 3 * sd, c + 3 * sd]; break;
    case "lognormal_q": {
      if (c > 0) { const k = Math.min(sd / c, 2); a = [c * Math.exp(-1.6448536 * k), c * Math.exp(1.6448536 * k)]; }
      else a = [1, 2];
      break;
    }
    case "beta": {
      if (c > 0 && c < 1) {
        const v = Math.min(sd * sd, c * (1 - c) * 0.9), k = c * (1 - c) / v - 1;
        a = [c * k, (1 - c) * k];
      } else a = [2, 2];
      break;
    }
    case "triangular": a = [c - sd * Math.sqrt(6), c, c + sd * Math.sqrt(6)]; break;
    default: a = [c];
  }
  return a.map(round6);
}

function sameArgs(a, b) {
  if (a.length < b.length) return false;
  for (let i = 0; i < b.length; i++) if (Number(a[i]) !== Number(b[i])) return false;
  return true;
}

/** Validate one distribution. Returns null when it can be run, else a message for the reader. */
function distError(name, dist, args) {
  if (!isFamily(dist)) return "this is not a distribution the model knows";
  const labels = FAMILIES[dist].args;
  for (let i = 0; i < labels.length; i++) {
    if (!Number.isFinite(args[i])) return `${labels[i]} is not a number`;
  }
  try {
    checkDist(name, dist, args);
  } catch (e) {
    return String(e.message).replace(`${name}: ${dist} `, "");
  }
  if (dist === "uniform" && !(args[0] < args[1])) return "low must be below high";
  if (FIXED_ONLY.has(name) && dist !== "fixed") return "the model reads one value of this input for every draw, so it must be fixed";
  if (name === "trainset_life" && dist === "fixed" && args[0] < 1) return "must be at least 1 year";
  if (name === "grant_prob" && dist === "fixed" && !(args[0] >= 0 && args[0] <= 1)) return "a probability must be between 0 and 1";
  return null;
}

// ------------------------------------------------------------------ an input row

let uid = 0;

class InputRow {
  constructor(def, ns, onChange, { disabled = false, note = "" } = {}) {
    this.def = def; this.ns = ns; this.onChange = onChange; this.disabled = disabled;
    this.id = `${ns}-${def.name}-${++uid}`;
    this.dist = def.dist; this.raw = def.args.map(String);
    this.nameEl = h("span", { class: "mb-row__name", id: this.id + "-name", text: def.name });
    const fams = Object.entries(FAMILIES).filter(([k]) => !FIXED_ONLY.has(def.name) || k === "fixed");
    this.select = h("select", { id: this.id + "-dist", disabled: disabled || null, "aria-describedby": this.id + "-err" },
      fams.map(([k, f]) => h("option", { value: k, text: f.label })));
    this.select.value = this.dist;
    this.select.addEventListener("change", () => this.changeFamily(this.select.value));
    this.args = h("div", { class: "mb-row__args" });
    this.err = h("p", { class: "mb-err", id: this.id + "-err", hidden: true });
    this.state = h("div", { class: "mb-row__state" });
    const src = [def.source, def.note].filter(Boolean);
    this.el = h("div", { class: "mb-row" + (disabled ? " is-off" : ""), role: "group", "aria-labelledby": this.id + "-name" },
      h("div", { class: "mb-row__id" }, this.nameEl,
        h("span", { class: "mb-row__unit", text: def.unit }),
        h("span", { class: "mb-row__cls", text: def.cls })),
      h("div", { class: "mb-row__dist" },
        h("label", { for: this.id + "-dist", class: "mb-row__lab", text: "Distribution" }),
        this.select),
      this.args, this.state,
      h("div", { class: "mb-row__src" },
        disabled ? h("p", { class: "mb-row__off", text: "The model does not read this input, so it cannot be changed here." }) : null,
        note ? h("p", { class: "mb-row__off", text: note }) : null,
        src.length ? h("details", {}, h("summary", { text: "Source" }), src.map((t) => h("p", { text: t }))) : null));
    this.renderArgs();
    this.refresh();
  }

  renderArgs() {
    this.args.replaceChildren();
    this.fields = FAMILIES[this.dist].args.map((lab, i) => {
      const inp = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false",
        id: `${this.id}-a${i}`, disabled: this.disabled || null, "aria-describedby": this.id + "-err" });
      inp.value = this.raw[i] ?? "";
      inp.addEventListener("input", () => { this.raw[i] = inp.value; this.refresh(); this.onChange(this); });
      this.args.append(h("label", { for: inp.id }, h("span", { text: lab }), inp));
      return inp;
    });
    this.args.append(this.err);
  }

  nums() { return FAMILIES[this.dist].args.map((_, i) => { const t = String(this.raw[i] ?? "").trim(); return t === "" ? NaN : Number(t); }); }

  changeFamily(dist) {
    const cur = this.nums();
    let m = distError(this.def.name, this.dist, cur) ? moments(this.def.dist, this.def.args) : moments(this.dist, cur);
    if (dist === this.def.dist) this.raw = this.def.args.map(String);
    else this.raw = seedArgs(dist, m.c, m.s).map(String);
    this.dist = dist;
    this.select.value = dist;
    this.renderArgs();
    this.refresh();
    this.onChange(this);
  }

  set(dist, args) {
    this.dist = dist; this.select.value = dist; this.raw = args.map(String);
    this.renderArgs(); this.refresh();
  }

  reset() { this.set(this.def.dist, this.def.args); }

  get error() { return this.disabled ? null : distError(this.def.name, this.dist, this.nums()); }
  get isDefault() { return this.dist === this.def.dist && sameArgs(this.nums(), this.def.args) && this.nums().length === this.def.args.length; }
  get value() { return { dist: this.dist, args: this.nums() }; }

  refresh() {
    const e = this.error;
    this.err.hidden = !e;
    this.err.textContent = e ? `Check: ${e}.` : "";
    for (const f of this.fields) f.setAttribute("aria-invalid", e ? "true" : "false");
    const changed = !this.disabled && !this.isDefault;
    this.el.classList.toggle("is-changed", changed);
    this.state.replaceChildren(...(changed
      ? [h("span", { class: "is-changed", text: "Changed" }),
        h("button", { type: "button", class: "mb-link", "aria-label": `Reset ${this.def.name}`, text: "Reset",
          onclick: () => { this.reset(); this.onChange(this); this.select.focus(); } })]
      : [h("span", { class: "mb-muted", text: this.disabled ? "Not used" : "Default" })]));
  }

  firstInvalid() { return this.fields[0] || this.select; }
}

// ------------------------------------------------------------------ page state

const ui = { rows: new Map(), fundRows: new Map(), ledgerRows: new Map(), taxInputs: {}, mechBoxes: {} };
let spec = null, g10 = null, paper = null;
let lastRunKey = null, lastResult = null, lastCfg = null, writtenHash = null, hashTimer = null;
let worker = null, runSeq = 0, running = null;

function globalsRead() {
  const errs = [];
  const fareRaw = $("g-fare").value.trim();
  let fare = null;
  if (fareRaw !== "") {
    fare = Number(fareRaw);
    if (!(Number.isFinite(fare) && fare > 0 && fare <= 2000)) { errs.push(["g-fare", "a fare must be a number above 0 and at most 2,000"]); fare = null; }
  }
  const seedRaw = $("g-seed").value.trim();
  let seed = Number(seedRaw);
  if (!(seedRaw !== "" && Number.isSafeInteger(seed) && seed >= 0)) { errs.push(["g-seed", "the seed must be a whole number, 0 or more"]); seed = null; }
  const rateRaw = $("g-rate").value.trim();
  if (rateRaw !== "") {
    const r = Number(rateRaw);
    if (!(Number.isFinite(r) && r > -100)) errs.push(["g-rate", "use a rate in percent, above -100"]);
  }
  const structure = document.querySelector('input[name="structure"]:checked')?.value || "S1";
  return { fare, seed, structure, n: Number($("g-n").value), overrun: $("g-overrun").checked, errs };
}

function showFieldErr(id, msg) {
  const err = $(id + "-err"), inp = $(id);
  if (!err) return;
  err.hidden = !msg;
  err.textContent = msg ? `Check: ${msg}.` : "";
  inp.setAttribute("aria-invalid", msg ? "true" : "false");
}

function taxesRead() {
  const errs = [], taxes = { corridor_only: $("t-corridor").checked };
  for (const t of TAXES) {
    const raw = ui.taxInputs[t.key].value.trim();
    const v = raw === "" ? 0 : Number(raw);
    if (!(Number.isFinite(v) && v >= 0 && v <= t.max)) { errs.push([`t-${t.key}`, `use a number from 0 to ${t.max}`]); taxes[t.key] = 0; }
    else taxes[t.key] = v;
  }
  return { taxes, errs };
}

function overrides(map) {
  const o = {};
  for (const [name, row] of map) if (!row.disabled && !row.isDefault && !row.error) o[name] = row.value;
  return o;
}

function allErrors() {
  const out = [];
  const g = globalsRead(), t = taxesRead();
  for (const [id, msg] of [...g.errs, ...t.errs]) out.push({ el: $(id), msg, name: id });
  for (const map of [ui.rows, ui.fundRows, ui.ledgerRows]) {
    for (const [name, row] of map) { const e = row.error; if (e) out.push({ el: row.firstInvalid(), msg: e, name }); }
  }
  return out;
}

function config() {
  const g = globalsRead(), t = taxesRead();
  return {
    n: g.n, seed: g.seed ?? DEFAULTS.seed, structure: g.structure, fare: g.fare, overrun: g.overrun,
    params: overrides(ui.rows),
    fund: { params: overrides(ui.fundRows), grant: ui.mechBoxes.grant.checked, rrif: ui.mechBoxes.rrif.checked,
      pab: ui.mechBoxes.pab.checked, taxes: t.taxes },
    ledgerParams: overrides(ui.ledgerRows),
  };
}

// ------------------------------------------------------------------ URL hash

function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(str) {
  if (!/^[A-Za-z0-9_-]*$/.test(str)) throw new Error("not base64url");
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function hashObject(cfg) {
  const o = { v: 1 };
  if (cfg.structure !== DEFAULTS.structure) o.s = cfg.structure;
  if (cfg.fare !== null) o.f = cfg.fare;
  if (cfg.n !== DEFAULTS.n) o.n = cfg.n;
  if (cfg.seed !== DEFAULTS.seed) o.sd = cfg.seed;
  if (cfg.overrun !== DEFAULTS.overrun) o.ov = cfg.overrun ? 1 : 0;
  const enc = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, [v.dist, ...v.args]]));
  if (Object.keys(cfg.params).length) o.p = enc(cfg.params);
  if (Object.keys(cfg.fund.params).length) o.fp = enc(cfg.fund.params);
  if (Object.keys(cfg.ledgerParams).length) o.lp = enc(cfg.ledgerParams);
  const m = {};
  for (const k of ["grant", "rrif", "pab"]) if (cfg.fund[k] !== DEFAULTS.mech[k]) m[k] = cfg.fund[k] ? 1 : 0;
  if (Object.keys(m).length) o.m = m;
  const t = {};
  for (const [k, v] of Object.entries(cfg.fund.taxes)) if (v !== DEFAULTS.taxes[k]) t[k] = typeof v === "boolean" ? (v ? 1 : 0) : v;
  if (Object.keys(t).length) o.t = t;
  return o;
}

function writeHash() {
  if (allErrors().length) return; // keep the last valid link
  const o = hashObject(config());
  const hash = Object.keys(o).length > 1 ? "#c=" + b64urlEncode(JSON.stringify(o)) : "";
  if (hash.length > HASH_MAX) {
    $("copy-status").textContent = "These settings are too long to fit in a link, so the address keeps the last settings that fit.";
    return;
  }
  if (hash === writtenHash) return;
  writtenHash = hash;
  history.replaceState(null, "", location.pathname + location.search + hash);
}

function isObj(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }

/** Apply a hash to the page. Returns a list of what was ignored, or null if there was nothing to read. */
function applyHash(hash) {
  const warn = [];
  resetAll(false);
  if (!hash || hash === "#") return null;
  if (!hash.startsWith("#c=")) return ["The address ends in something this page does not use, so the page shows the defaults."];
  let o;
  try {
    if (hash.length > HASH_MAX) throw new Error("too long");
    o = JSON.parse(b64urlDecode(hash.slice(3)));
    if (!isObj(o)) throw new Error("not an object");
  } catch {
    return ["The settings in this link could not be read, so the page shows the defaults."];
  }
  const known = new Set(["v", "s", "f", "n", "sd", "ov", "p", "fp", "lp", "m", "t"]);
  for (const k of Object.keys(o)) if (!known.has(k)) warn.push(`Ignored an unknown setting "${short(k)}".`);
  if (o.v !== undefined && o.v !== 1) warn.push("The link was made by a different version of this page; settings it shares with this one were kept.");
  if (o.s !== undefined) {
    if (o.s === "S1" || o.s === "S2") document.querySelector(`input[name="structure"][value="${o.s}"]`).checked = true;
    else warn.push("Ignored a ridership model that is neither S1 nor S2.");
  }
  if (o.f !== undefined) {
    if (typeof o.f === "number" && Number.isFinite(o.f) && o.f > 0 && o.f <= 2000) $("g-fare").value = String(o.f);
    else warn.push("Ignored a fare that is not a number between 0 and 2,000.");
  }
  if (o.n !== undefined) {
    if (N_CHOICES.includes(o.n)) $("g-n").value = String(o.n);
    else warn.push("Ignored a number of draws other than 5,000, 20,000 or 50,000.");
  }
  if (o.sd !== undefined) {
    if (Number.isSafeInteger(o.sd) && o.sd >= 0) $("g-seed").value = String(o.sd);
    else warn.push("Ignored a seed that is not a whole number.");
  }
  if (o.ov !== undefined) {
    if (o.ov === 0 || o.ov === 1) $("g-overrun").checked = o.ov === 1;
    else warn.push("Ignored an overrun setting that is not on or off.");
  }
  const rows = (key, map, what) => {
    if (o[key] === undefined) return;
    if (!isObj(o[key])) { warn.push(`Ignored the ${what}: they were not in a form this page reads.`); return; }
    for (const [name, v] of Object.entries(o[key])) {
      const row = map.get(name);
      if (!row) { warn.push(`Ignored an unknown input "${short(name)}".`); continue; }
      if (row.disabled) { warn.push(`Ignored ${name}: the model does not read it.`); continue; }
      if (!Array.isArray(v) || !isFamily(v[0]) || v.length !== FAMILIES[v[0]].args.length + 1 ||
          v.slice(1).some((x) => typeof x !== "number")) {
        warn.push(`Ignored ${name}: its distribution could not be read.`); continue;
      }
      const e = distError(name, v[0], v.slice(1));
      if (e) { warn.push(`Ignored ${name}: ${e}.`); continue; }
      row.set(v[0], v.slice(1));
    }
  };
  rows("p", ui.rows, "model inputs");
  rows("fp", ui.fundRows, "funding inputs");
  rows("lp", ui.ledgerRows, "ledger inputs");
  if (o.m !== undefined) {
    if (!isObj(o.m)) warn.push("Ignored the funding choices: they were not in a form this page reads.");
    else for (const [k, v] of Object.entries(o.m)) {
      if (!Object.prototype.hasOwnProperty.call(ui.mechBoxes, k)) warn.push(`Ignored an unknown funding source "${short(k)}".`);
      else if (v === 0 || v === 1) ui.mechBoxes[k].checked = v === 1;
      else warn.push(`Ignored the ${MECH_LABEL[k]} setting: it is not on or off.`);
    }
  }
  if (o.t !== undefined) {
    if (!isObj(o.t)) warn.push("Ignored the taxes: they were not in a form this page reads.");
    else for (const [k, v] of Object.entries(o.t)) {
      const t = TAXES.find((x) => x.key === k);
      if (k === "corridor_only") {
        if (v === 0 || v === 1) $("t-corridor").checked = v === 1;
        else warn.push("Ignored the corridor setting: it is not on or off.");
      } else if (!t) warn.push(`Ignored an unknown tax "${short(k)}".`);
      else if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= t.max) ui.taxInputs[k].value = String(v);
      else warn.push(`Ignored the ${MECH_LABEL[t.tax].toLowerCase()} rate: use a number from 0 to ${t.max}.`);
    }
  }
  syncRateFromRow();
  return warn;
}

function showNotice(lines) {
  const box = $("mb-notice");
  if (!lines || !lines.length) { box.hidden = true; box.replaceChildren(); return; }
  box.hidden = false;
  const one = lines.length === 1 && !lines[0].startsWith("Ignored");
  box.replaceChildren(...[
    h("p", { style: "margin:0", text: one ? lines[0]
      : "Some settings in this link were not used. The rest of the run is as linked." }),
    one ? null : h("ul", {}, lines.slice(0, 12).map((l) => h("li", { text: l }))),
    lines.length > 12 ? h("p", { style: "margin:0", text: `And ${lines.length - 12} more.` }) : null].filter(Boolean));
}

// ------------------------------------------------------------------ change handling

function syncRateFromRow() {
  const row = ui.rows.get("social_rate");
  if (!row) return;
  const v = row.value;
  const f = $("g-rate");
  if (row.dist === "fixed" && !row.error) { f.value = String(round6(v.args[0] * 100)); f.placeholder = ""; }
  else { f.value = ""; f.placeholder = "set in the inputs"; }
  showFieldErr("g-rate", null);
}

function onRowChange(row) {
  if (row && row.def.name === "social_rate" && ui.rows.get("social_rate") === row) syncRateFromRow();
  changed();
}

function changed() {
  const g = globalsRead(), t = taxesRead();
  for (const id of ["g-fare", "g-seed", "g-rate"]) showFieldErr(id, (g.errs.find((e) => e[0] === id) || [])[1]);
  for (const x of TAXES) showFieldErr(`t-${x.key}`, (t.errs.find((e) => e[0] === `t-${x.key}`) || [])[1]);
  updateTaxHints();
  clearTimeout(hashTimer);
  hashTimer = setTimeout(writeHash, 250);
  $("copy-status").textContent = "";
  updateStatus();
}

function cfgKey(cfg) { return JSON.stringify(cfg); }

function updateStatus() {
  if (running) return; // the run's own messages stand until it finishes
  const errs = allErrors();
  const st = $("run-status"), res = $("mb-results");
  st.classList.toggle("is-bad", errs.length > 0);
  if (lastResult) {
    const stale = errs.length > 0 || cfgKey(config()) !== lastRunKey;
    res.classList.toggle("is-stale", stale);
    setResState(stale ? "stale" : "done");
  }
  if (errs.length) st.textContent = `Check ${errs.length === 1 ? "1 setting" : errs.length + " settings"} marked below before running.`;
  else if (!lastResult) st.textContent = "Ready. Press Run the model.";
  else if (cfgKey(config()) !== lastRunKey) st.textContent = "Settings changed since the last run. Press Run the model to update.";
  else st.textContent = `Done: ${nf(0).format(lastResult.n)} draws in ${fx(lastResult.ms / 1000, 1)} s.`;
}

function setResState(kind, msg) {
  const el = $("mb-res-state");
  el.classList.toggle("is-bad", kind === "error");
  el.replaceChildren();
  if (kind === "running") el.append(h("b", { text: "Running. " }), msg || "");
  else if (kind === "error") el.append(h("b", { text: "Error: " }), msg);
  else if (kind === "stale") el.append(h("b", { text: "Out of date. " }), "These results are for the previous settings. Run the model to update them.");
  else if (kind === "done") el.append(h("b", { text: "Current. " }), `These results are for the settings on this page (${describeRun(lastCfg)}).`);
  else el.textContent = msg || "";
}

function describeRun(cfg) {
  if (!cfg) return "";
  const bits = [cfg.structure === "S1" ? "diversion model, S1" : "reference-class model, S2",
    cfg.fare === null ? "reference fare" : `$${fx(cfg.fare, 0)} fare`, `${nf(0).format(cfg.n)} draws`, `seed ${cfg.seed}`];
  if (!cfg.overrun) bits.push("no overrun");
  return bits.join(", ");
}

// ------------------------------------------------------------------ running

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  worker.onmessage = (ev) => {
    const { id, result, error } = ev.data || {};
    if (!running || id !== running.id) return;
    const cfg = running.cfg;
    running = null;
    $("mb-results").classList.remove("is-busy");
    $("mb-results").removeAttribute("aria-busy");
    if (error) return fail(error);
    lastResult = result; lastCfg = cfg; lastRunKey = cfgKey(cfg);
    try { renderAll(result, cfg); } catch (e) { return fail("the results could not be drawn: " + e.message); }
    updateStatus();
  };
  worker.onerror = (ev) => {
    if (ev.preventDefault) ev.preventDefault();
    const msg = ev.message || "the background worker stopped";
    worker.terminate(); worker = null;
    if (running) { running = null; fail(msg); }
  };
  return worker;
}

function fail(msg) {
  running = null;
  const res = $("mb-results");
  res.classList.remove("is-busy"); res.removeAttribute("aria-busy");
  setResState("error", `the run did not finish (${msg}). Your settings are unchanged. Check the inputs you changed, or reset them, and run again.`);
  const st = $("run-status");
  st.classList.add("is-bad");
  st.textContent = "Error: the run did not finish. See Results.";
}

function run() {
  const errs = allErrors();
  if (errs.length) {
    updateStatus();
    errs[0].el.scrollIntoView({ block: "center" });
    errs[0].el.focus({ preventScroll: true });
    return;
  }
  const cfg = config();
  if (running) { worker.terminate(); worker = null; } // a newer run replaces the one in progress
  let w;
  try { w = getWorker(); } catch (e) {
    return fail("this browser cannot run the model in the background: " + e.message);
  }
  running = { id: ++runSeq, cfg };
  const res = $("mb-results");
  res.classList.add("is-busy"); res.setAttribute("aria-busy", "true");
  res.classList.remove("is-stale");
  const msg = `${nf(0).format(cfg.n)} draws. ${lastResult ? "The numbers below are from the previous run until this one finishes." : ""}`;
  setResState("running", msg);
  const st = $("run-status");
  st.classList.remove("is-bad");
  st.textContent = `Running ${nf(0).format(cfg.n)} draws...`;
  writeHash();
  w.postMessage({ type: "run", id: running.id, cfg });
}

// ------------------------------------------------------------------ results

function renderAll(r, cfg) {
  renderResults(r, cfg);
  renderFunding(r.funding, cfg);
  renderLedger(r.ledger);
}

function renderResults(r, cfg) {
  const body = $("mb-res-body");
  const H = r.headline;
  const test = (q, tag, p, se) => h("div", { class: "mb-test" },
    h("dt", {}, q, " ", h("span", { class: "mb-muted", text: tag })),
    h("dd", {}, h("span", { class: "mb-p", text: fpct(p) }),
      h("span", { class: "mb-se", text: mcText(p, se, r.n) })));
  const tests = h("dl", { class: "mb-tests" },
    test(`Over ${finYears(cfg)}, can fares and other revenue pay to run the trains?`, "(V1, operating)", H.P_V1, H.se_V1),
    test("Can fares repay the construction?", "(V2, financial)", H.P_V2, H.se_V2),
    test("Do the benefits to Texas exceed the costs?", "(V3, social)", H.P_V3, H.se_V3));
  const lead = h("p", { class: "mb-hint", text: `Each percentage is the share of the ${nf(0).format(r.n)} simulated futures in which the line passes that test. The standard error is the Monte Carlo error from using a finite number of draws; when no draw passes, the bound says how small the share could still be.` });

  const fig = h("figure", { class: "fg mb-fig", id: "bcr-fig" },
    h("figcaption", { class: "fg__cap" }, h("b", { text: "Benefit-cost ratio." }),
      ` Above: the median (dot) and the 95% highest density interval, the shortest range holding 95% of the draws (line). Below: the share of draws in each bin. Social discount rate ${socialRateText()}.`),
    h("div", { class: "mb-fig__svg" }),
    h("p", { class: "mb-fig__note" }),
    h("details", { class: "fg__table" }, h("summary", { text: "The numbers behind the figure" }), h("div", { class: "mb-fig__tbl" })));

  const facts = h("dl", { class: "mb-facts" },
    h("dt", { text: "Benefit-cost ratio" }), h("dd", {}, h("span", { class: "num", text: fx(H.bcr.median, 2) }),
      ` median, 95% HDI ${fiv(H.bcr, 2)}, mean ${fx(H.bcr.mean, 2)}`),
    h("dt", { text: "Riders in year 10 of service" }), h("dd", {}, h("span", { class: "num", text: fx(r.riders_y10.median, 1) }),
      ` million one-way trips a year, median; 95% HDI ${fiv(r.riders_y10, 1)}`),
    h("dt", { text: "Opening year" }), h("dd", {}, h("span", { class: "num", text: fx(r.opening_year.median, 0).replace(",", "") }),
      ` median; 95% HDI ${fx(r.opening_year.hdi_lo, 0).replace(",", "")} to ${fx(r.opening_year.hdi_hi, 0).replace(",", "")}`),
    h("dt", { text: "Capital cost" }), h("dd", {}, "$", h("span", { class: "num", text: fx(r.capex_b.median, 1) }),
      ` billion median, ${cfg.overrun ? "with" : "without"} the overrun; 95% HDI ${fiv(r.capex_b, 1)}`));
  if (H.n_nonfinite_bcr) facts.append(h("dt", { text: "Ratio not defined" }), h("dd", { text: `${H.n_nonfinite_bcr} draws (left out of the interval and the figure)` }));

  body.replaceChildren(lead, tests, fig, facts, comparison(r, cfg));
  drawBcr();
}

/** The financial test's window as words: "50 years", or the input's name when it is drawn. */
function finYears(cfg) {
  const row = ui.rows.get("ops_years_fin");
  const v = cfg && cfg.params.ops_years_fin ? cfg.params.ops_years_fin : row ? { dist: row.def.dist, args: row.def.args } : null;
  if (!v) return "the financial window";
  return v.dist === "fixed" ? `${round6(v.args[0])} years` : "the years in ops_years_fin";
}

function socialRateText() {
  const row = ui.rows.get("social_rate");
  if (!row) return "as set";
  const v = lastCfg && lastCfg.params.social_rate ? lastCfg.params.social_rate : { dist: row.def.dist, args: row.def.args };
  return v.dist === "fixed" ? `${round6(v.args[0] * 100)}%` : `drawn from a ${FAMILIES[v.dist].label} distribution`;
}

function niceTicks(lo, hi, want) {
  const span = hi - lo, raw = span / want, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => span / x <= want) || 10 * mag;
  const out = [];
  for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + step * 1e-9; i++) out.push(Number((i * step).toPrecision(10)));
  out.step = step;
  return out;
}
function stepDigits(step) { return Math.max(0, Math.min(3, -Math.floor(Math.log10(step) + 1e-9) + (String(step).includes("25") ? 1 : 0))); }

function drawBcr(force = true) {
  const fig = $("bcr-fig");
  if (!fig || !lastResult) return;
  const boxW = fig.querySelector(".mb-fig__svg").clientWidth;
  if (!force && boxW === fig._w) return;
  fig._w = boxW;
  const hist = lastResult.bcr_hist, B = lastResult.headline.bcr;
  const box = fig.querySelector(".mb-fig__svg"), note = fig.querySelector(".mb-fig__note"), tbl = fig.querySelector(".mb-fig__tbl");
  if (!hist) { box.replaceChildren(h("p", { class: "mb-empty", text: "No draw gave a defined ratio, so there is nothing to draw." })); return; }
  const W = Math.max(280, Math.round(box.clientWidth || 600));
  const narrow = W < 480;
  const m = { l: 46, r: 14, t: 8 }, pw = W - m.l - m.r;
  const stripY = 30, histTop = 62, histH = narrow ? 130 : 160, axisY = histTop + histH, Hh = axisY + 46;
  const x = (v) => m.l + (v - hist.lo) / (hist.hi - hist.lo) * pw;
  const maxShare = Math.max(...hist.counts) / hist.n;
  const yTicks = niceTicks(0, maxShare, 4), yTop = yTicks[yTicks.length - 1] >= maxShare ? yTicks[yTicks.length - 1] : maxShare;
  const y = (sh) => axisY - sh / yTop * histH;
  const svg = s("svg", { viewBox: `0 0 ${W} ${Hh}`, width: W, height: Hh, role: "img",
    "aria-label": `Benefit-cost ratio: median ${fx(B.median, 2)}, 95% highest density interval ${fiv(B, 2)}. Break-even is 1.0.` });
  // y grid and ticks
  for (const t of yTicks) {
    svg.append(s("line", { class: "fg__grid", x1: m.l, x2: m.l + pw, y1: y(t), y2: y(t) }));
    svg.append(s("text", { class: "fg__tick", x: m.l - 6, y: y(t) + 3, "text-anchor": "end" }, `${Number((t * 100).toPrecision(3))}%`));
  }
  svg.append(s("text", { class: "fg__axislabel", x: m.l, y: histTop - 8 }, "Share of draws"));
  // bars
  const bw = pw / hist.counts.length;
  hist.counts.forEach((c, i) => {
    if (!c) return;
    const hgt = axisY - y(c / hist.n);
    svg.append(s("rect", { class: "mb-bar-fill", x: m.l + i * bw + 0.5, y: axisY - hgt, width: Math.max(0.5, bw - 1), height: hgt }));
  });
  // x axis
  svg.append(s("line", { x1: m.l, x2: m.l + pw, y1: axisY, y2: axisY, stroke: "#141414", "stroke-width": 1 }));
  const xt = niceTicks(hist.lo, hist.hi, narrow ? 5 : 8), xd = stepDigits(xt.step);
  for (const t of xt) {
    svg.append(s("line", { x1: x(t), x2: x(t), y1: axisY, y2: axisY + 4, stroke: "#141414" }));
    svg.append(s("text", { class: "fg__tick", x: x(t), y: axisY + 16, "text-anchor": "middle" }, fx(t, xd)));
  }
  svg.append(s("text", { class: "fg__axislabel", x: m.l + pw / 2, y: axisY + 36, "text-anchor": "middle" }, "Benefit-cost ratio"));
  // estimate strip
  svg.append(s("text", { class: "fg__rowsub", x: m.l, y: stripY - 12 }, "Median and 95% HDI"));
  svg.append(s("line", { class: "fg__iv", x1: x(Math.max(hist.lo, B.hdi_lo)), x2: x(Math.min(hist.hi, B.hdi_hi)), y1: stripY, y2: stripY }));
  if (B.median <= hist.hi) svg.append(s("circle", { class: "fg__dot", cx: x(B.median), cy: stripY, r: 5.5 }));
  // break-even line
  if (1 >= hist.lo && 1 <= hist.hi) {
    svg.append(s("line", { class: "fg__ref", x1: x(1), x2: x(1), y1: 4, y2: axisY }));
    const right = x(1) + 150 < m.l + pw;
    svg.append(s("text", { class: "fg__reflabel", x: x(1) + (right ? 5 : -5), y: histTop + 12, "text-anchor": right ? "start" : "end" },
      "1.0: benefits equal costs"));
  }
  box.replaceChildren(svg);
  const notes = [hist.lo < 0 ? "The horizontal axis starts below zero because some draws have a negative ratio." : "Both axes start at zero."];
  if (hist.above) notes.push(`${nf(0).format(hist.above)} draws (${fpct(hist.above / hist.n)}) above ${fx(hist.hi, 2)} are counted but not drawn.`);
  note.textContent = notes.join(" ");
  tbl.replaceChildren(h("table", { class: "mb-table" },
    h("thead", {}, h("tr", {}, h("th", { text: "Ratio from" }), h("th", { text: "to" }), h("th", { class: "n", text: "Draws" }), h("th", { class: "n", text: "Share" }))),
    h("tbody", {}, hist.counts.map((c, i) => h("tr", {},
      h("td", { class: "n", text: fx(hist.lo + i * hist.width, 3) }), h("td", { class: "n", text: fx(hist.lo + (i + 1) * hist.width, 3) }),
      h("td", { class: "n", text: nf(0).format(c) }), h("td", { class: "n", text: fpct(c / hist.n) }))),
    hist.above ? h("tr", {}, h("td", { class: "n", text: fx(hist.hi, 3) }), h("td", { text: "and above" }),
      h("td", { class: "n", text: nf(0).format(hist.above) }), h("td", { class: "n", text: fpct(hist.above / hist.n) })) : null)));
}

function changedNames(cfg) {
  const out = [];
  if (cfg.fare !== null) out.push("the fare");
  if (cfg.seed !== DEFAULTS.seed) out.push("the seed");
  if (cfg.n !== DEFAULTS.n) out.push("the number of draws");
  if (!cfg.overrun) out.push("the overrun");
  out.push(...Object.keys(cfg.params));
  return out;
}

function comparison(r, cfg) {
  const wrap = h("div", {});
  wrap.append(h("h3", { text: "Compared with the paper" }));
  const P = paper && paper[cfg.structure];
  if (!P) {
    wrap.append(h("p", { class: "mb-empty", text: "The paper's numbers could not be loaded here, so there is nothing to compare with." }));
    return wrap;
  }
  const rows = [
    ["P(V1), operating", fpct(r.headline.P_V1), fpct(P.P_V1)],
    ["P(V2), financial", fpct(r.headline.P_V2), fpct(P.P_V2)],
    ["P(V3), social", fpct(r.headline.P_V3), fpct(P.P_V3)],
    ["Benefit-cost ratio, median", fx(r.headline.bcr.median, 2), fx(P.bcr_median, 2)],
    ["Riders in year 10, million, median", fx(r.riders_y10.median, 1), fx(P.riders_y10_median, 1)],
    ["Opening year, median", fx(r.opening_year.median, 0).replace(",", ""), fx(P.opening_year_median, 0).replace(",", "")],
  ];
  wrap.append(h("div", { class: "mb-table-wrap" }, h("table", { class: "mb-table mb-cmp" },
    h("caption", { text: `The paper's ${cfg.structure} run: default inputs, 7% social rate, reference fare, ${nf(0).format(paper.n_draws)} draws.` }),
    h("thead", {}, h("tr", {}, h("th", { text: "" }), h("th", { class: "n", text: "This run" }), h("th", { class: "n", text: "The paper" }))),
    h("tbody", {}, rows.map(([a, b, c]) => h("tr", {}, h("th", { scope: "row", text: a }), h("td", { class: "n", text: b }), h("td", { class: "n", text: c })))))));
  const ch = changedNames(cfg);
  const fundOnly = !ch.length;
  wrap.append(h("p", { class: "mb-hint", text: fundOnly
    ? "This run uses the paper's model settings. The two columns differ only by Monte Carlo error: the browser draws its own random numbers, so it matches the paper in distribution, not draw by draw."
    : `You changed ${ch.length > 6 ? ch.slice(0, 6).join(", ") + ` and ${ch.length - 6} more` : ch.join(", ")}. Some of the difference is Monte Carlo error, because the browser draws its own random numbers; at the paper's settings the two agree within that error.` }));
  return wrap;
}

// ------------------------------------------------------------------ funding panel

function updateTaxHints() {
  if (!g10) return;
  const t = taxesRead().taxes;
  for (const x of TAXES) {
    const one = { [x.key]: t[x.key], corridor_only: t.corridor_only };
    const y = taxYields(g10, one)[x.tax];
    const hint = $(`t-${x.key}-hint`);
    const ref = g10.reference_rates_pct[x.ref];
    const scope = (x.tax === "grocery" || x.tax === "gasoline") ? (t.corridor_only ? " in the corridor counties" : " statewide") : "";
    hint.textContent = (t[x.key] > 0 ? `Raises $${fx(y, 2)} billion a year${scope}. ` : "Not used. ") +
      `The paper tested ${round6(ref)}%.`;
  }
}

function buildFunding() {
  $("f-years").textContent = String(g10.tax_stream.years);
  $("f-start").textContent = String(spec.structural.base_year + g10.tax_stream.start_t);
  const defs = new Map(fundingParams(g10).map((p) => [p.name, p]));
  const mech = $("f-mech");
  for (const M of MECHS) {
    const box = h("input", { type: "checkbox", id: `m-${M.key}`, checked: DEFAULTS.mech[M.key] || null });
    box.addEventListener("change", changed);
    ui.mechBoxes[M.key] = box;
    const rows = h("div", { class: "mb-rows" });
    for (const name of M.params) {
      const row = new InputRow(defs.get(name), "fp", onRowChange);
      ui.fundRows.set(name, row);
      rows.append(row.el);
    }
    mech.append(h("div", { class: "mb-mech" }, h("label", { class: "mb-check" }, box, h("span", { text: M.label })), rows));
  }
  const taxes = $("f-taxes");
  for (const t of TAXES) {
    const inp = h("input", { type: "text", id: `t-${t.key}`, inputmode: "decimal", autocomplete: "off",
      "aria-describedby": `t-${t.key}-hint t-${t.key}-err` });
    inp.value = String(DEFAULTS.taxes[t.key]);
    inp.addEventListener("input", changed);
    ui.taxInputs[t.key] = inp;
    taxes.append(h("label", { class: "mb-field", for: inp.id }, h("span", { text: t.label }), inp,
      h("span", { class: "mb-hint", id: `t-${t.key}-hint` }), h("span", { class: "mb-err", id: `t-${t.key}-err`, hidden: true })));
  }
  const share = g10.bases_b.corridor_pop_share;
  const cor = h("input", { type: "checkbox", id: "t-corridor" });
  cor.addEventListener("change", changed);
  taxes.append(h("div", { class: "mb-field" }, h("label", { class: "mb-check" }, cor,
    h("span", { text: `Collect the grocery and gasoline taxes in the corridor counties only (${fx(share * 100, 0)}% of Texans)` }))));
  const growth = new InputRow(defs.get("tax_base_growth"), "fp", onRowChange);
  ui.fundRows.set("tax_base_growth", growth);
  $("f-growth").append(h("div", { class: "mb-rows" }, growth.el));
  updateTaxHints();
}

function renderFunding(F, cfg) {
  const out = $("f-out");
  const facts = h("dl", { class: "mb-facts" },
    h("dt", { text: "Capital gap" }), h("dd", {}, "$", h("span", { class: "num", text: fx(F.gap.median, 1) }),
      ` billion median, mean ${fx(F.gap.mean, 1)}, 95% HDI ${fiv(F.gap, 1)}`),
    h("dt", { text: "Draws with a gap" }), h("dd", { text: fpct(F.P_gap_positive) }));
  if (F.gap.n_nonfinite) facts.append(h("dt", { text: "Draws with no defined gap" }),
    h("dd", { text: `${nf(0).format(F.gap.n_nonfinite)}: the model returned no number for them (check inputs such as a zero fare). They are left out of the figures below and count as not covered.` }));
  const rows = F.used.map((k) => [MECH_LABEL[k], F.mech[k]]);
  let table;
  if (!rows.length) table = h("p", { class: "mb-empty", text: "No source of money is chosen, so the whole gap remains." });
  else table = h("div", { class: "mb-table-wrap" }, h("table", { class: "mb-table" },
    h("caption", { text: "Present value in 2025, $ billion, and share of each draw's gap (1 where a draw has no gap, as in the paper)." }),
    h("thead", {}, h("tr", {}, h("th", { text: "Source" }), h("th", { class: "n", text: "Mean" }), h("th", { class: "n", text: "Median" }),
      h("th", { class: "n", text: "95% HDI" }), h("th", { class: "n", text: "Share of gap, median" }), h("th", { class: "n", text: "Share, 95% HDI" }))),
    h("tbody", {}, [...rows, ["All chosen sources", F.total]].map(([lab, v], i, arr) =>
      h("tr", { class: i === arr.length - 1 ? "mb-sum" : null }, h("th", { scope: "row", text: lab }),
        h("td", { class: "n", text: fx(v.pv.mean, 2) }), h("td", { class: "n", text: fx(v.pv.median, 2) }),
        h("td", { class: "n", text: fiv(v.pv, 2) }), h("td", { class: "n", text: fpct(v.share.median) }),
        h("td", { class: "n", text: `${fpct(v.share.hdi_lo)} to ${fpct(v.share.hdi_hi)}` }))))));
  const scope = F.grocery_scope < 1 ? "corridor" : "statewide";
  const close = h("dl", { class: "mb-facts" },
    h("dt", { text: "All chosen sources cover the gap" }), h("dd", {}, h("span", { class: "num", text: fpct(F.P_cover) }),
      ` of draws (${mcText(F.P_cover, F.P_cover_se, lastResult.n)})`),
    h("dt", { text: "Gap left over" }), h("dd", {}, "$", h("span", { class: "num", text: fx(F.rest.median, 1) }),
      ` billion median, 95% HDI ${fiv(F.rest, 1)}`),
    h("dt", { text: "Payroll tax that would close it" }), h("dd", {}, h("span", { class: "num", text: fx(F.payroll_rate.median, 2) + "%" }),
      ` of private wages in the two metros, median across draws; 95% HDI ${fiv(F.payroll_rate, 2)}%`),
    h("dt", { text: "Or a grocery sales tax" }), h("dd", {}, h("span", { class: "num", text: fx(F.grocery_rate.median, 2) + "%" }),
      ` ${scope}, median across draws; 95% HDI ${fiv(F.grocery_rate, 2)}%`));
  const note = h("p", { class: "mb-hint", text: `Each rate is the one that would pay off that draw's leftover gap over ${g10.tax_stream.years} years, on top of the sources already chosen. The grant, loan and bond figures assume each could be had; the grant comes with the probability set above.` });
  out.replaceChildren(facts, table, close, note, incidence(cfg.fund.taxes));
}

function incidence(taxes) {
  const I = g10.incidence_pct_income;
  const rows = [];
  if (taxes.grocery_pct > 0) rows.push([`Grocery tax at ${taxes.grocery_pct}%`, I.grocery_2pct.map((x) => x * taxes.grocery_pct / 2)]);
  if (taxes.gasoline_pct > 0) rows.push([`Gasoline tax at ${taxes.gasoline_pct}%`, I.gasoline_2pct.map((x) => x * taxes.gasoline_pct / 2)]);
  if (taxes.franchise_pct > 0) rows.push([`Franchise surcharge of ${taxes.franchise_pct}%`, I.franchise_whole_tax.map((x) => x * taxes.franchise_pct / 100)]);
  const wrap = h("div", {});
  if (!rows.length && !(taxes.payroll_pct > 0)) return wrap;
  wrap.append(h("h3", { text: "Who pays the taxes" }));
  if (rows.length) {
    const q = I.quintile_upper_income;
    const heads = ["Lowest fifth", "Second", "Middle", "Fourth", "Top fifth"];
    wrap.append(h("div", { class: "mb-table-wrap" }, h("table", { class: "mb-table" },
      h("caption", { text: `Share of household income, %, by income fifth (fiscal ${I.year}; the fifths end at $${q.map((v) => nf(0).format(v)).join(", $")}). Scaled in proportion to the rate from the Comptroller's incidence figures.` }),
      h("thead", {}, h("tr", {}, h("th", { text: "Tax" }), heads.map((x) => h("th", { class: "n", text: x })))),
      h("tbody", {}, rows.map(([lab, v]) => h("tr", {}, h("th", { scope: "row", text: lab }), v.map((x) => h("td", { class: "n", text: fx(x, 3) }))))))));
  }
  const notes = [];
  if (taxes.franchise_pct > 0) notes.push(`About ${fx(I.franchise_exported_share_pct, 0)}% of the franchise tax is paid by people outside Texas, which the table leaves out.`);
  if (taxes.payroll_pct > 0) notes.push("The paper has no income breakdown for a payroll tax, so none is shown.");
  if (notes.length) wrap.append(h("p", { class: "mb-hint", text: notes.join(" ") }));
  wrap.append(h("details", { class: "fg__table" }, h("summary", { text: "Sources" }),
    Object.values(I.sources).map((src) => h("p", {}, src.detail, ". ", h("a", { href: src.url, text: "Comptroller's report" })))));
  return wrap;
}

// ------------------------------------------------------------------ ledger panel

function buildLedger() {
  if (LEDGER_SPEC.placeholder) {
    $("l-placeholder").append(h("p", { class: "mb-placeholder" }, h("b", { text: "Placeholder. " }),
      "The rows and inputs in this panel exist only to test it. Their numbers are made up and are not findings of the study."));
  }
  const rows = h("div", { class: "mb-rows" });
  for (const p of LEDGER_SPEC.params || []) {
    const row = new InputRow({ note: "", ...p }, "lp", onRowChange);
    ui.ledgerRows.set(p.name, row);
    rows.append(row.el);
  }
  if ((LEDGER_SPEC.params || []).length) $("l-inputs").append(h("h3", { text: "Ledger inputs" }), rows);
}

function renderLedger(L) {
  const out = $("l-out");
  if (!L || L.error) {
    out.replaceChildren(h("p", { class: "mb-res__state is-bad" }, h("b", { text: "Error: " }),
      `the ledger could not be computed (${L ? L.error : "no result"}). The rest of the run is unaffected.`));
    return;
  }
  const sides = [["gain", "Gains"], ["loss", "Losses"], ["info", "For information, not added"]];
  const body = h("tbody", {});
  const line = (label, note, v, cls) => h("tr", { class: cls || null },
    h("th", { scope: "row" }, label, note ? h("span", { class: "mb-row__unit", text: note }) : null),
    h("td", { class: "n", text: fx(v.y10.median, 1) }), h("td", { class: "n", text: fiv(v.y10, 1) }), h("td", { class: "n", text: fx(v.y10.mean, 1) }),
    h("td", { class: "n", text: fx(v.pv.median, 0) }), h("td", { class: "n", text: fiv(v.pv, 0) }), h("td", { class: "n", text: fx(v.pv.mean, 0) }));
  let any = false;
  for (const [side, title] of sides) {
    const rs = (LEDGER_SPEC.rows || []).filter((r) => r.side === side && L.rows[r.key]);
    if (!rs.length) continue;
    any = true;
    body.append(h("tr", { class: "mb-group" }, h("th", { colspan: 7, scope: "colgroup", text: title })));
    for (const r of rs) body.append(line(r.label, r.note, L.rows[r.key]));
  }
  const tl = new Map((LEDGER_SPEC.totals || []).map((t) => [t.key, t]));
  const tkeys = Object.keys(L.totals || {});
  if (tkeys.length) {
    body.append(h("tr", { class: "mb-group" }, h("th", { colspan: 7, scope: "colgroup", text: "Totals" })));
    for (const k of tkeys) body.append(line(tl.get(k)?.label || k, tl.get(k)?.note || "", L.totals[k], "mb-sum"));
  }
  if (!any && !tkeys.length) { out.replaceChildren(h("p", { class: "mb-empty", text: "The ledger has no rows yet." })); return; }
  let nf = 0;
  for (const v of [...Object.values(L.rows || {}), ...Object.values(L.totals || {})]) nf = Math.max(nf, v.y10.n_nonfinite || 0, v.pv.n_nonfinite || 0);
  const warn = nf ? h("p", { class: "mb-hint", text: `${nf} draws gave no number for at least one row (check inputs such as a zero fare); they are left out of that row's median, interval and mean.` }) : null;
  out.replaceChildren(warn || "", h("div", { class: "mb-table-wrap" }, h("table", { class: "mb-table mb-ledger-table" },
    h("caption", { text: "Year 10: $ million a year in the tenth year of service. Present value: $ million at the social discount rate over the social window. The two business-tax rows are the exception: present value at the cost of capital, and the levy's first year in the year-10 columns. 95% HDI: the shortest range holding 95% of the draws." }),
    h("thead", {},
      h("tr", {}, h("th", { text: "" }), h("th", { colspan: 3, scope: "colgroup", text: "Year 10, $M a year" }), h("th", { colspan: 3, scope: "colgroup", text: "Present value, $M" })),
      h("tr", {}, h("th", { text: "Item" }), ["Median", "95% HDI", "Mean", "Median", "95% HDI", "Mean"].map((x) => h("th", { class: "n", text: x })))),
    body)));
}

// ------------------------------------------------------------------ inputs panel

function buildInputs() {
  const byName = new Map(spec.params.map((p) => [p.name, p]));
  const placed = new Set();
  const wrap = $("i-groups");
  wrap.replaceChildren();
  const groups = GROUPS.map(([t, names]) => [t, names.filter((n) => byName.has(n))]);
  const rest = spec.params.map((p) => p.name).filter((n) => !groups.some(([, ns]) => ns.includes(n)));
  if (rest.length) groups.push(["Other inputs", rest]);
  for (const [title, names] of groups) {
    if (!names.length) continue;
    const rows = h("div", { class: "mb-rows" });
    for (const name of names) {
      if (placed.has(name)) continue;
      placed.add(name);
      const def = byName.get(name);
      const row = new InputRow(def, "p", onRowChange, { disabled: !def.used_by_simulate, note: NOTES[name] || "" });
      ui.rows.set(name, row);
      rows.append(row.el);
    }
    wrap.append(h("h3", { text: title }), rows);
  }
}

// ------------------------------------------------------------------ reset, copy, init

function resetAll(announce = true) {
  document.querySelector(`input[name="structure"][value="${DEFAULTS.structure}"]`).checked = true;
  $("g-fare").value = "";
  $("g-n").value = String(DEFAULTS.n);
  $("g-seed").value = String(DEFAULTS.seed);
  $("g-overrun").checked = DEFAULTS.overrun;
  for (const map of [ui.rows, ui.fundRows, ui.ledgerRows]) for (const row of map.values()) row.reset();
  for (const [k, b] of Object.entries(ui.mechBoxes)) b.checked = DEFAULTS.mech[k];
  for (const t of TAXES) ui.taxInputs[t.key].value = String(DEFAULTS.taxes[t.key]);
  $("t-corridor").checked = DEFAULTS.taxes.corridor_only;
  syncRateFromRow();
  if (announce) {
    showNotice(null);
    changed();
    writeHash();
    $("run-status").textContent = "Settings reset to the study's defaults. Press Run the model to update the results.";
  }
}

async function copyLink() {
  writeHash();
  const url = location.href, st = $("copy-status");
  const fallback = () => {
    st.replaceChildren("Copy this link: ", h("input", { type: "text", readonly: true, value: url, "aria-label": "Link to this run",
      style: "width:min(22rem,80vw);font:inherit" }));
    st.querySelector("input").select();
  };
  const extra = allErrors().length ? " It holds the last settings that could run, not the ones marked Check." : "";
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(url); st.textContent = "Link copied." + extra; }
    else fallback();
  } catch { fallback(); }
}

async function loadJson(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
}

async function init() {
  try {
    [spec, g10] = await Promise.all([loadJson("./spec.json"), loadJson("./g10spec.json")]);
  } catch (e) {
    setResState("error", `the model's inputs could not be loaded (${e.message}). Reload the page to try again.`);
    $("run-status").textContent = "Error: the model could not be loaded.";
    $("run-status").classList.add("is-bad");
    $("run-btn").disabled = true;
    $("i-groups").replaceChildren(h("p", { class: "mb-empty", text: "The inputs could not be loaded." }));
    return;
  }
  try { paper = await loadJson("./paper.json"); } catch { paper = null; }
  const [lo, hi] = spec.constants.LEK_FARE;
  $("g-lek-fare").textContent = `$${lo} to $${hi}`;
  buildInputs();
  buildFunding();
  buildLedger();
  $("g-seed").value = String(DEFAULTS.seed);
  syncRateFromRow();

  const form = $("mb-globals");
  form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
  for (const id of ["g-fare", "g-seed"]) $(id).addEventListener("input", changed);
  $("g-rate").addEventListener("input", () => {
    const raw = $("g-rate").value.trim(), r = Number(raw), row = ui.rows.get("social_rate");
    if (raw !== "" && Number.isFinite(r) && r > -100 && row) { row.set("fixed", [r / 100]); }
    changed();
  });
  for (const el of [$("g-n"), $("g-overrun"), ...document.querySelectorAll('input[name="structure"]')]) el.addEventListener("change", changed);
  $("g-reset").addEventListener("click", () => resetAll(true));
  $("run-btn").addEventListener("click", run);
  $("copy-btn").addEventListener("click", copyLink);
  window.addEventListener("hashchange", () => {
    if (location.hash === writtenHash || (location.hash === "" && writtenHash === "")) return;
    writtenHash = location.hash;
    showNotice(applyHash(location.hash));
    changed();
    run();
  });
  let rt = null;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => drawBcr(false), 120); }).observe($("mb-results"));

  writtenHash = location.hash;
  showNotice(applyHash(location.hash));
  changed();
  run();
}

init();
