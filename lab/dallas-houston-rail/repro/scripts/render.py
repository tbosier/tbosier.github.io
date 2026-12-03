"""Fill {{path|format}} tokens in a template from results/results.json.

Every number in the paper and the web page comes through here, so prose and
results cannot drift apart. An unknown path is an error, not a blank.

  path    dot path into results.json; list items by index (main.S1_rate_7.bcr.1)
  format  pct (probability as a percent, with "under 0.1%" style ends),
          f0 f1 f2 f3 (fixed decimals), b1 ($1.2B from billions), m0 ($12M from
          millions), x1 (1.2x), d0 (dollars, no decimals), int, raw

Usage: render.py <template> <output>
"""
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


FMT = {
    "pct": pct,
    "f0": lambda v: f"{v:,.0f}", "f1": lambda v: f"{v:,.1f}", "f2": lambda v: f"{v:,.2f}", "f3": lambda v: f"{v:,.3f}",
    "b0": lambda v: f"${v:,.0f}B", "b1": lambda v: f"${v:,.1f}B", "m0": lambda v: f"${v:,.0f}M",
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


SPECIAL = {"@param_table": param_table, "@gate_log": _file("gate_log.md"), "@g7_review": _file("g7_review.md"),
           "@panel": _file("g9_panel.md")}


def render(text):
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
