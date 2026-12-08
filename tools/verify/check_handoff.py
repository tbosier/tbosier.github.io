"""Recompute the handoff figures from the raw scenarios, outside the browser.

    uv run --no-project --python 3.12 --with numpy python -I tools/verify/check_handoff.py [seed]

Reads tools/verify/dump.js handoff, then with numpy alone:
  1. the forecast and market-rate figures from the 400 scenarios, and the
     demand-to-market correlation from the forecast's monthly innovations
     and the weekly rate index;
  2. the commitment, solved exactly a second way: a dynamic program over
     lanes and trucks, which needs no assumption about the shape of each
     lane's value. Its exposure must equal the browser's. The plan for
     average demand is solved the same way, at the fractional means;
  3. the perfect-information benchmark;
  4. the dispatch week: conservation, miles from the city coordinates, each
     tractor's driving clock replayed leg by leg (eleven hours, then ten
     off), pickup windows, no tractor in two places, and the quarter's own
     hauls that Commit assumed.
Not checked independently: the random-dispatch comparison (the best of the
browser's own random passes, kept by the same rule as the greedy ones) and
the weekly-rule quarter total (a random split), which is only checked to be
no larger than what Commit assumed.
Prints OK, or what disagreed.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
seed = sys.argv[1] if len(sys.argv) > 1 else "20261201"
network = sys.argv[2] if len(sys.argv) > 2 else "southwest"
D = json.loads(subprocess.run(["node", str(HERE / "dump.js"), "handoff", seed, network],
                              check=True, capture_output=True, text=True).stdout)
bad = []


def same(name, browser, here, tol=1e-6):
    if not np.allclose(browser, here, rtol=tol, atol=tol):
        bad.append(f"{name}: browser {browser} here {here}")


d = np.array(D["d"], dtype=float)          # lanes x K
s = np.array(D["s"], dtype=float)
lanes = D["lanes"]
c = np.array([ln["c"] for ln in lanes], dtype=float)
p = np.array([ln["p"] for ln in lanes], dtype=float)
miles = np.array([ln["miles"] for ln in lanes])
L, K = d.shape
fleet = D["fleet"]
h = D["handoff"]

# 1. Forecast and market figures.
tot = d.sum(axis=0)
same("forecast mean", h["forecastLoads"]["mean"], tot.mean())
same("forecast lo95", h["forecastLoads"]["lo95"], np.quantile(tot, 0.025))
same("forecast hi95", h["forecastLoads"]["hi95"], np.quantile(tot, 0.975))
dbar = d.mean(axis=1)
same("mean demand by lane", D["dbar"], dbar)
rate = (dbar[:, None] * s).sum(axis=0) / (dbar * miles).sum()
same("market rate", h["marketRate"]["perMile"], rate.mean())
same("market lo95", h["marketRate"]["lo95"], np.quantile(rate, 0.025))
same("market hi95", h["marketRate"]["hi95"], np.quantile(rate, 0.975))

# rho: monthly volume surprise against the monthly change in the rate index
weeks, months = D["weeks"], D["months"]
per = weeks / months
idx = D["rateIndex"]
msum = np.zeros(months)
mcnt = np.zeros(months)
for wk, v in enumerate(idx):
    if v is None:
        continue
    m = min(months - 1, int(math.floor((wk + 0.5) / per)))
    msum[m] += v
    mcnt[m] += 1
a, b = [], []
for m in range(14, months):
    if mcnt[m] and mcnt[m - 1]:
        a.append(D["innov"][m] / math.sqrt(D["innovVar"][m]))
        b.append(msum[m] / mcnt[m] - msum[m - 1] / mcnt[m - 1])
r_raw = float(np.corrcoef(a, b)[0, 1])
rho = float(np.clip(r_raw, -0.95, 0.95))
same("rho", h["marketRate"]["rho"], rho)
# 95% interval by Fisher's transform
zr, se = math.atanh(r_raw), 1 / math.sqrt(len(a) - 3)
same("rho lower 95%", h["marketRate"]["rhoLo"], math.tanh(zr - 1.96 * se))
same("rho upper 95%", h["marketRate"]["rhoHi"], math.tanh(zr + 1.96 * se))
same("rho months", h["marketRate"]["rhoMonths"], len(a), 0)


def exposure(x):
    x = np.asarray(x, dtype=float)[:, None]
    return float((((s - c[:, None]) * np.maximum(d - x, 0)) + p[:, None] * np.maximum(x - d, 0)).sum(axis=0).mean())


def knapsack(value, cap):
    """value[i][u] = total value of u trucks on lane i. Exact, any shape."""
    best = np.zeros(cap + 1)
    picks = []
    for vi in value:
        vi = np.asarray(vi)
        new = np.full(cap + 1, -np.inf)
        pick = np.zeros(cap + 1, dtype=int)
        for u in range(min(len(vi), cap + 1)):
            cand = np.full(cap + 1, -np.inf)
            cand[u:] = best[:cap + 1 - u] + vi[u]
            better = cand > new + 1e-12
            new[better] = cand[better]
            pick[better] = u
        best = new
        picks.append(pick)
    x, cc = [0] * len(value), cap
    for i in range(len(value) - 1, -1, -1):
        x[i] = int(picks[i][cc])
        cc -= x[i]
    return np.array(x), best


# 2. The commitment, by dynamic program. Value of u trucks = minus exposure.
value = []
for i in range(L):
    top = int(d[i].max()) + 1
    v = []
    for u in range(top + 1):
        v.append(-float(((s[i] - c[i]) * np.maximum(d[i] - u, 0) + p[i] * np.maximum(u - d[i], 0)).mean()))
    value.append(np.array(v) - v[0])
x_dp, best = knapsack(value, fleet)
x_b = np.array(D["x"])
same("exposure of the plan", D["expPlan"], exposure(x_dp))
same("exposure, browser plan", D["expPlan"], exposure(x_b))
same("promised", h["promised"], int(x_b.sum()), 0)
if x_dp.sum() == fleet and np.isfinite(best[fleet - 1]):
    last = best[fleet] - best[fleet - 1]
    best_up = knapsack(value, fleet + 1)[1]
    after = best_up[fleet + 1] - best_up[fleet]
    # With whole trucks any price between the next truck's value and the last
    # one's clears the market; the Lagrangian's must sit in that interval.
    tol = max(1.0, 0.02 * abs(last))
    if h["method"] == "Lagrangian" and not (after - tol <= h["shadowPrice"] <= last + tol):
        bad.append(f"shadow price {h['shadowPrice']} outside [{after}, {last}], the next and last trucks' values")
same("shadow price in handoff", h["shadowPrice"], D["lam"])
same("brokered", D["brokered"], np.maximum(d - x_b[:, None], 0).mean(axis=1))
same("unused", D["unused"], np.maximum(x_b[:, None] - d, 0).mean(axis=1))
same("handoff brokered", h["brokered"], np.maximum(d - x_b[:, None], 0).mean(axis=1).sum())
same("handoff unused", h["unused"], np.maximum(x_b[:, None] - d, 0).mean(axis=1).sum())

# The plan for average demand, at the fractional means and mean premiums.
spread = (s - c[:, None]).mean(axis=1)
same("mean premium by lane", D["spreadBar"], spread)
mvalue = []
for i in range(L):
    top = int(math.ceil(dbar[i])) + 1
    mvalue.append(np.array([-(spread[i] * max(dbar[i] - u, 0) + p[i] * max(u - dbar[i], 0)) for u in range(top + 1)]))
x_mean, _ = knapsack(mvalue, fleet)
same("plan for average demand, its value at the means",
     sum(mvalue[i][D["xMean"][i]] for i in range(L)), sum(mvalue[i][x_mean[i]] for i in range(L)))
same("mean-value exposure", D["expMean"], exposure(D["xMean"]))
same("value of planning on the distribution", h["vss"], D["expMean"] - D["expPlan"])

# 3. Perfect information: each scenario's demand known.
perfect = 0.0
for k in range(K):
    sp = s[:, k] - c
    order = np.argsort(-sp, kind="stable")
    left, xk = fleet, np.zeros(L)
    for i in order:
        if sp[i] <= 0:
            continue
        xk[i] = min(d[i, k], left)
        left -= xk[i]
    perfect += (sp * np.maximum(d[:, k] - xk, 0)).sum()
same("perfect-information exposure", D["expPerfect"], perfect / K)

# 4. The week.
cities = D["cities"]
dsp = D["dispatch"]


def road(a_, b_):
    A, B = cities[a_], cities[b_]
    r = math.pi / 180
    x = (math.sin((B["lat"] - A["lat"]) * r / 2) ** 2 +
         math.cos(A["lat"] * r) * math.cos(B["lat"] * r) * math.sin((B["lon"] - A["lon"]) * r / 2) ** 2)
    return 1.17 * 2 * 3958.8 * math.asin(math.sqrt(x))


loads = {ld["id"]: ld for ld in D["loads"]}
hauled_by_lane = [0] * L
loaded = empty = 0.0
seen = set()
used = 0
for t in D["tractors"]:
    at, free, clock = t["home"], 0.0, 0.0
    used += 1 if t["legs"] else 0
    for leg in t["legs"]:
        if leg["from"] != at or leg["startH"] < free - 1e-9:
            bad.append(f"tractor {t['id']} jumps or overlaps at {leg}")
        same(f"tractor {t['id']} leg miles", leg["miles"], road(leg["from"], leg["to"]))
        if leg["startH"] - free >= dsp["restH"] - 1e-9:
            clock = 0.0
        hrs = leg["miles"] / dsp["mph"]
        dock = 2 * dsp["dockH"] if leg["kind"] == "loaded" else 0
        rests = (leg["endH"] - leg["startH"] - dock - hrs) / dsp["restH"]
        need = 0 if clock + hrs <= dsp["driveH"] + 1e-9 else math.ceil((clock + hrs - dsp["driveH"]) / dsp["driveH"] - 1e-9)
        if abs(rests - round(rests)) > 1e-6 or round(rests) < need:
            bad.append(f"tractor {t['id']} breaks hours of service: {rests:.2f} rests, needs {need}")
        clock = clock + hrs - dsp["driveH"] * round(rests)
        if leg["kind"] == "loaded":
            ld = loads[leg["load"]]
            if ld["id"] in seen:
                bad.append(f"load {ld['id']} hauled twice")
            seen.add(ld["id"])
            ln = lanes[ld["lane"]]
            if (leg["from"], leg["to"]) != (ln["o"], ln["d"]):
                bad.append(f"load {ld['id']} on the wrong lane")
            if not (ld["readyH"] - 1e-9 <= leg["startH"] <= ld["readyH"] + dsp["windowH"] + 1e-9):
                bad.append(f"load {ld['id']} picked up outside its window")
            hauled_by_lane[ld["lane"]] += 1
            loaded += leg["miles"]
        else:
            empty += leg["miles"]
        at, free = leg["to"], leg["endH"]
week = D["week"]["lanes"]
q = D["week"]["scenario"]
for i, wl in enumerate(week):
    if wl["hauled"] != hauled_by_lane[i] or wl["hauled"] + wl["brokered"] != wl["demand"]:
        bad.append(f"lane {i} week does not add up: {wl} hauled by legs {hauled_by_lane[i]}")
    if wl["demand"] > d[i, q]:
        bad.append(f"lane {i}: week has {wl['demand']} loads, its quarter {d[i, q]}")
    cap0 = math.floor(x_b[i] / 13)
    if wl["own"] > cap0:
        bad.append(f"lane {i}: {wl['own']} own loads, the week's share of the promise is {cap0}")
same("loaded miles", h["loadedMiles"], loaded)
same("empty miles", h["emptyMiles"], empty)
same("week loads", h["weekLoads"], sum(wl["demand"] for wl in week), 0)
same("week own", h["weekOwn"], sum(wl["own"] for wl in week), 0)
same("week hauled", h["weekHauled"], len(seen), 0)
same("week brokered", h["weekBrokered"], sum(wl["demand"] for wl in week) - len(seen), 0)
same("tractors used", h["tractorsUsed"], used, 0)
same("empty share", h["emptyShare"], empty / (empty + loaded))
same("own hauls Commit assumed", h["ownQuarterPlanned"], np.minimum(d, x_b[:, None]).mean(axis=1).sum())
if h["ownQuarterWeekly"] > h["ownQuarterPlanned"] + 1e-9:
    bad.append("the weekly rule hauls more than Commit assumed")

print(f"seed {seed}: forecast {tot.mean():.1f} loads [{np.quantile(tot, .025):.0f}, {np.quantile(tot, .975):.0f}], "
      f"market ${rate.mean():.3f}/mi, rho {rho:.2f} on {len(a)} months, promised {x_b.sum()} ({h['method']}), "
      f"shadow price ${D['lam']:.0f}, VSS ${h['vss']:.0f}, week {h['weekHauled']}/{h['weekLoads']} hauled, "
      f"empty {empty / (empty + loaded):.1%} vs random {h['randomEmptyShare']:.1%}, "
      f"own hauls a quarter {h['ownQuarterPlanned']:.0f} assumed, {h['ownQuarterWeekly']:.0f} by weeks")
if bad:
    print("MISMATCH")
    for x in bad:
        print("  " + x)
    sys.exit(1)
print("OK")
