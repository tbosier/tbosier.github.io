"""Reference for scripts/ledger_parity.mjs: the ledger formulas (g10.ledger_rows) at
fixed inputs. Model outputs and inputs come from a real model run (n draws of S1 and
S2), the ledger inputs from g10.draw_ledger, the funding from g10.stack; three draws
are then edited to hit edge cases (no gap, a gap the non-tax stack covers, an
opening year far out, a social window past the horizon).

Usage: .venv/bin/python -I scripts/ledger_parity_ref.py [out.json]
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from hsr import g10, model  # noqa: E402
from hsr.g9 import _pv_annuity  # noqa: E402


def case(S, n, seed):
    o = model.simulate(n, seed=seed, structure=S)
    p = o["_params"]
    f = g10.draw_funding(n, seed)
    s = g10.stack(o, f)
    g_tax = np.random.default_rng(seed + 13).uniform(0.01, 0.02, n)
    fund = {"gap_b": np.clip(-o["npv_fin_b"], 0, None), "nontax_b": s["total"],
            "pv1": _pv_annuity(p["wacc_real"], g_tax, 2, 30)}
    ld = g10.draw_ledger(n, seed)
    oo = {k: np.array(o[k], dtype=float) for k in g10.LEDGER_O_KEYS}
    pp = {k: np.array(p[k], dtype=float) for k in g10.LEDGER_P_KEYS}
    fund["gap_b"][0] = 0.0
    fund["nontax_b"][1] = fund["gap_b"][1] + 1.0
    oo["opening_year"][2] = 2060.0
    pp["ops_years_soc"][3] = 100.0       # a window past the model's horizon: the hiring row is capped
    rows, tot = g10.ledger_rows(oo, pp, ld, fund)
    L = lambda d: {k: list(map(float, v)) for k, v in d.items()}  # noqa: E731
    return {"name": f"{S}_seed{seed}", "o": L(oo), "p": L(pp), "ld": L(ld), "fund": L(fund),
            "rows": {k: [list(map(float, v[0])), list(map(float, v[1]))] for k, v in rows.items()},
            "totals": {k: [list(map(float, v[0])), list(map(float, v[1]))] for k, v in tot.items()}}


def main(out=None):
    out = Path(out) if out else Path(os.environ.get("TMPDIR", "/tmp")) / "hsr_ledger_ref.json"
    cases = [case("S1", 300, 11), case("S2", 300, 12)]
    out.write_text(json.dumps({"cases": cases}))
    print("wrote", out)


if __name__ == "__main__":
    main(*sys.argv[1:])
