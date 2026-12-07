"""Fill {{path|format}} tokens in a template from results/results.json.

Every number in the paper and the web page comes through here, so prose and
results cannot drift apart. An unknown path is an error, not a blank.

  path    dot path into results.json; list items by index (main.S1_rate_7.bcr.1)
  format  pct (probability as a percent, with "under 0.1%" style ends),
          f0 f1 f2 f3 (fixed decimals), b1 ($1.2B from billions), m0 ($12M from
          millions), x1 (1.2x), d0 (dollars, no decimals), int, raw

Citations: [@key] or [@key1; @key2] become numbered links [1], [1, 2], numbered
in order of first use, and {{@references}} prints the numbered list. Keys live in
paper/references.csv; an unknown key is an error.

Usage: render.py <template> <output>
"""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
R = json.loads((ROOT / "results" / "results.json").read_text())


def get(path):
    x = R
    for part in path.split("."):
        if isinstance(x, list):
            x = x[int(part)]
        else:
            if part not in x:
                raise KeyError(f"no '{part}' in path '{path}'")
            x = x[part]
    return x


def pct(p):
    if p < 0.001:
        return "under 0.1%"
    if p > 0.999:
        return "over 99.9%"
    if p < 0.01:
        return f"{p * 100:.1f}%"
    return f"{round(p * 100)}%"


def money_m(v):
    """$M with a sign that reads: -$82M, $0.4M, and $1.2B from $1,000M up."""
    a = abs(v)
    if a >= 999.5:
        body, unit = f"{a / 1000:,.1f}", "B"
    else:
        body, unit = (f"{a:,.1f}" if a < 9.95 else f"{a:,.0f}"), "M"
    return ("-" if v < 0 and body.strip("0.,") else "") + f"${body}{unit}"


FMT = {
    "pct": pct,
    "f0": lambda v: f"{v:,.0f}", "f1": lambda v: f"{v:,.1f}", "f2": lambda v: f"{v:,.2f}", "f3": lambda v: f"{v:,.3f}",
    "b0": lambda v: f"${v:,.0f}B", "mm": money_m, "b1": lambda v: f"${v:,.1f}B", "m0": lambda v: f"${v:,.0f}M",
    "x1": lambda v: f"{v:.1f}x", "d0": lambda v: f"${v:,.0f}", "int": lambda v: f"{int(round(v))}",
    "pc0": lambda v: f"{v * 100:.0f}%", "raw": str,
}


def param_table():
    rows = ["| Parameter | Class | Distribution | Unit | Source |", "|---|---|---|---|---|"]
    for p in R["parameters"]:
        src = p["source"].replace("|", "/").replace("\n", " ")
        rows.append(f"| `{p['name']}` | {p['cls']} | {p['distribution']} | {p['unit']} | {src} |")
    return "\n".join(rows)


def _file(name):
    return lambda: (ROOT / "notes" / name).read_text().strip()


def _cell(s):
    return f"{money_m(s['mean'])} | {money_m(s['median'])} | {money_m(s['hdi_lo'])} to {money_m(s['hdi_hi'])}"


def ledger_table(col, sides, totals=()):
    """Ledger rows from results.json G10_ledger: S1 and S2, mean, median and 95% HDI."""
    L = R["G10_ledger"]
    head = ("| Row | S1 mean | S1 median | S1 95% HDI | S2 mean | S2 median | S2 95% HDI |\n"
            "|---|---|---|---|---|---|---|\n")
    out = []
    for r in L["rows"]:
        if r["side"] in sides:
            out.append(f"| {r['label']} | {_cell(L['S1']['rows'][r['key']][col])} | "
                       f"{_cell(L['S2']['rows'][r['key']][col])} |")
    for t in L["totals"]:
        if t["key"] in totals:
            out.append(f"| **{t['label']}** | {_cell(L['S1']['totals'][t['key']][col])} | "
                       f"{_cell(L['S2']['totals'][t['key']][col])} |")
    return head + "\n".join(out)


def ledger_face():
    """The sponsor's forecast at face value (S2 with the reference-class ratio at 1):
    losses, base-model gains and the totals, mean, median and 95% HDI, PV and year 10."""
    L = R["G10_ledger"]
    keys = [("rows", r["key"], r["label"]) for r in L["rows"] if r["side"] in ("loss", "gain")]
    keys += [("totals", t["key"], f"**{t['label']}**") for t in L["totals"]]
    out = ["| Row | Year 10 mean | Year 10 median | Year 10 95% HDI | PV mean | PV median | PV 95% HDI |",
           "|---|---|---|---|---|---|---|"]
    for grp, k, label in keys:
        v = L["S2_face"][grp][k]
        out.append(f"| {label} | {_cell(v['y10_m'])} | {_cell(v['pv_m'])} |")
    return "\n".join(out)


def ledger_params():
    rows = ["| Input | Class | Distribution | Unit | Source |", "|---|---|---|---|---|"]
    for p in R["G10_ledger"]["params"]:
        rows.append(f"| `{p['name']}` | {p['cls']} | {p['distribution']} | {p['unit']} | {p['source']} |")
    return "\n".join(rows)


TOTALS = ("loss", "gain_core", "gain_wide", "net_core", "net_wide")
SPECIAL = {"@ledger_pv": lambda: ledger_table("pv_m", ("loss", "gain"), TOTALS),
           "@ledger_y10": lambda: ledger_table("y10_m", ("loss", "gain"), TOTALS),
           "@ledger_info_pv": lambda: ledger_table("pv_m", ("info",)),
           "@ledger_info_y10": lambda: ledger_table("y10_m", ("info",)),
           "@ledger_params": ledger_params, "@ledger_face": ledger_face,
           "@param_table": param_table, "@gate_log": _file("gate_log.md"), "@g7_review": _file("g7_review.md"),
           "@panel": _file("g9_panel.md")}


REFS_CSV = ROOT / "paper" / "references.csv"
CITE = re.compile(r"\[(@[A-Za-z0-9_:-]+(?:\s*;\s*@[A-Za-z0-9_:-]+)*)\]")


def load_refs():
    """paper/references.csv plus any paper/references_*.csv (generated lists)."""
    rows = []
    for p in [REFS_CSV] + sorted(REFS_CSV.parent.glob("references_*.csv")):
        if p.exists():
            with open(p, newline="") as fh:
                rows += list(csv.DictReader(fh))
    keys = [r["key"] for r in rows]
    dup = {k for k in keys if keys.count(k) > 1}
    if dup:
        raise ValueError(f"duplicate reference keys: {sorted(dup)}")
    return {r["key"]: r for r in rows}


def ref_entry(r):
    parts = [r["authors"].strip()]
    if r.get("date", "").strip():
        parts.append(f"({r['date'].strip()})")
    head = " ".join(p for p in parts if p)
    title = r["title"].strip()
    pub = r.get("publisher", "").strip()
    out = f"{head}. {title}." if head else f"{title}."
    if pub:
        out += f" {pub}."
    if r.get("url", "").strip():
        out += f" <{r['url'].strip()}>"
    if r.get("accessed", "").strip():
        out += f" Accessed {r['accessed'].strip()}."
    return out


def cite(text, refs):
    """Replace citation markers with numbers; return text and the ordered keys."""
    order = []

    def num(key):
        if key not in refs:
            raise KeyError(f"unknown reference key '{key}'")
        if key not in order:
            order.append(key)
        return order.index(key) + 1

    def sub(m):
        keys = [k.strip().lstrip("@") for k in m.group(1).split(";")]
        nums = [num(k) for k in keys]
        return "[" + ", ".join(f"[{n}](#ref-{n})" for n in nums) + "]"

    return CITE.sub(sub, text), order


def references_block(order, refs):
    if not order:
        return "No sources cited."
    return "\n".join(f'{i}. <span id="ref-{i}"></span>{ref_entry(refs[k])}' for i, k in enumerate(order, 1))


INCLUDE = re.compile(r"\{\{\s*@include\s+([A-Za-z0-9_./-]+)\s*\}\}")


def expand_includes(text, depth=0):
    """{{@include paper/sections/x.md}} pastes that file (relative to the project
    root) before anything else is rendered, so its tokens and citations are
    numbered with the rest of the document."""
    if depth > 5:
        raise RecursionError("includes nested too deep")

    def sub(m):
        p = (ROOT / m.group(1)).resolve()
        if ROOT.resolve() not in p.parents:
            raise ValueError(f"include outside the project: {m.group(1)}")
        return expand_includes(p.read_text().strip(), depth + 1)
    return INCLUDE.sub(sub, text)


def render(text):
    text = expand_includes(text)
    refs = load_refs()
    text, order = cite(text, refs)
    text = text.replace("{{@references}}", references_block(order, refs))

    def sub(m):
        if m.group(1).strip() in SPECIAL:
            return SPECIAL[m.group(1).strip()]()
        path, _, fmt = m.group(1).partition("|")
        return FMT[fmt or "raw"](get(path.strip()))
    return re.sub(r"\{\{\s*([^}]+?)\s*\}\}", sub, text)


if __name__ == "__main__":
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    out = render(src.read_text())
    if "{{" in out:
        raise SystemExit("unrendered token left in " + str(dst))
    dst.write_text(out)
    print("rendered", dst)
