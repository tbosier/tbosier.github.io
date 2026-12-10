"""Check the browser's forecast against statsmodels.

    uv run --no-project --python 3.12 --with numpy --with statsmodels --with scipy \
        python -I tools/verify/check_forecast.py [seed]

Reads the monthly series and the browser's fitted variances from
tools/verify/dump.js, then:
  1. runs statsmodels' Kalman filter at those variances and compares the
     log likelihood, the three monthly means and sds, and the sd of the
     quarter's total (from the joint forecast covariance);
  2. refits by maximum likelihood in statsmodels (unrestricted, no grid) and
     reports how far the browser's grid lands from it;
  3. recomputes the backtest's three error rates in numpy.
Prints OK, or what disagreed.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import statsmodels.api as sm

HERE = Path(__file__).resolve().parent
seed = sys.argv[1] if len(sys.argv) > 1 else "20261201"
network = sys.argv[2] if len(sys.argv) > 2 else "southwest"
d = json.loads(subprocess.run(["node", str(HERE / "dump.js"), "forecast", seed, network],
                              check=True, capture_output=True, text=True).stdout)
y = np.array(d["y"])
H = 3
bad = []


def model(series):
    m = sm.tsa.UnobservedComponents(series, irregular=True, level=True, stochastic_level=True,
                                    trend=True, stochastic_trend=False, seasonal=12,
                                    stochastic_seasonal=True)
    return m


def at(series, s2e, s2l, s2s):
    m = model(series)
    m.initialize_approximate_diffuse(1e7 * s2e)
    m.loglikelihood_burn = 13
    return m.filter([s2e, s2l, s2s])


def close(name, a, b, tol):
    if not np.allclose(a, b, rtol=tol, atol=tol):
        bad.append(f"{name}: browser {np.round(a, 6)} statsmodels {np.round(b, 6)}")


# 1. Same variances, same answers.
res = at(y, d["s2e"], d["s2l"], d["s2s"])
close("log likelihood", d["llc"], res.llf, 1e-6)
fc = res.get_forecast(H)
close("monthly means", np.array(d["mean"]), fc.predicted_mean, 1e-6)
close("monthly sds", np.array(d["sd"]), np.sqrt(fc.var_pred_mean), 1e-6)
# Joint covariance of the three months, from statsmodels' own system
# matrices and its predicted state after the last month:
#   Cov(y_i, y_j) = Z T^(j-i) P_i Z'  (i <= j),  plus the noise on i == j.
def sys_matrix(name):
    a = np.asarray(res.model[name])
    return a[:, :, 0] if a.ndim == 3 else a


Z = sys_matrix("design")
T = sys_matrix("transition")
R = sys_matrix("selection")
Q = sys_matrix("state_cov")
Hm = float(sys_matrix("obs_cov")[0, 0])
P = res.predicted_state_cov[:, :, -1]
Ps = [P]
for _ in range(H - 1):
    Ps.append(T @ Ps[-1] @ T.T + R @ Q @ R.T)
total_var = 0.0
for i in range(H):
    for j in range(H):
        lo, hi = min(i, j), max(i, j)
        Tp = np.linalg.matrix_power(T, hi - lo)
        total_var += float((Z @ Tp @ Ps[lo] @ Z.T).item())
    total_var += Hm
close("quarter total", d["total"], float(np.sum(fc.predicted_mean)), 1e-6)
close("quarter total sd", d["totalSd"], np.sqrt(total_var), 1e-6)

# 1b. The browser's grid choice is the grid's best under statsmodels too.
def grid_best(series):
    best = None
    for qL in [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10]:
        for qS in [0, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1]:
            r = at(series, 1.0, qL, qS)
            v = r.forecasts_error[0, 13:]
            F = r.forecasts_error_cov[0, 0, 13:]
            n = len(v)
            s2e = float(np.sum(v * v / F) / n)
            llc = -0.5 * (n * np.log(2 * np.pi * s2e) + np.sum(np.log(F)) + n)
            if best is None or llc > best[0]:
                best = (llc, s2e, qL, qS)
    return best


gb = grid_best(y)
if (gb[2], gb[3]) != (d["qL"], d["qS"]):
    bad.append(f"grid choice: browser qL={d['qL']} qS={d['qS']}, statsmodels qL={gb[2]} qS={gb[3]}")
close("grid log likelihood", d["llc"], gb[0], 1e-6)

# 2. statsmodels' own maximum likelihood fit, for scale.
mle = model(y)
mle.loglikelihood_burn = 13
fit = mle.fit(disp=False)
mle_total = float(np.sum(fit.get_forecast(H).predicted_mean))
print(f"grid fit: qL={d['qL']} qS={d['qS']} quarter total {d['total']:.1f} sd {d['totalSd']:.1f}")
print(f"statsmodels MLE: quarter total {mle_total:.1f} (browser off by {d['total'] - mle_total:+.1f})")

# 3. The backtest, recomputed.
em = er = en = act = 0.0
for o in d["backtest"]["origins"]:
    yy = y[:o]
    # refit on the browser's grid with statsmodels' filter
    best = None
    for qL in [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10]:
        for qS in [0, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1]:
            r = at(yy, 1.0, qL, qS)
            v = r.forecasts_error[0, 13:]
            F = r.forecasts_error_cov[0, 0, 13:]
            n = len(v)
            s2e = float(np.sum(v * v / F) / n)
            llc = -0.5 * (n * np.log(2 * np.pi * s2e) + np.sum(np.log(F)) + n)
            if best is None or llc > best[0]:
                best = (llc, s2e, qL, qS)
    _, s2e, qL, qS = best
    m = at(yy, s2e, s2e * qL, s2e * qS).get_forecast(H).predicted_mean
    act_ = y[o:o + H]
    rr = yy[-3:].mean()
    naive = yy[-12:-12 + H] + (yy[-12:].mean() - yy[-24:-12].mean())
    em += np.abs(act_ - m).sum()
    er += np.abs(act_ - rr).sum()
    en += np.abs(act_ - naive).sum()
    act += np.abs(act_).sum()
close("backtest model WAPE", d["backtest"]["model"], em / act, 1e-6)
close("backtest run rate WAPE", d["backtest"]["runRate"], er / act, 1e-9)
close("backtest naive WAPE", d["backtest"]["naive"], en / act, 1e-9)
print(f"backtest WAPE: model {em / act:.3%} run rate {er / act:.3%} seasonal naive with trend {en / act:.3%}")

# 4. The posterior, rebuilt from statsmodels' filter and scipy's t.
#    Each grid pair at its own best noise scale gives llc (the weight, up to
#    a shared constant), the quarter's mean (the t's location) and the
#    quarter's sd (the t's scale); nu is the number of scored months.
#    Nothing below reuses the browser's HDI method: scipy solves each
#    interval from the t's density and CDF directly.
from scipy import stats


def quarter(res_):
    fc_ = res_.get_forecast(H)
    def m_(name):
        a = np.asarray(res_.model[name])
        return a[:, :, 0] if a.ndim == 3 else a
    Z_, T_, R_, Q_ = m_("design"), m_("transition"), m_("selection"), m_("state_cov")
    H_ = float(m_("obs_cov")[0, 0])
    Ps_ = [res_.predicted_state_cov[:, :, -1]]
    for _ in range(H - 1):
        Ps_.append(T_ @ Ps_[-1] @ T_.T + R_ @ Q_ @ R_.T)
    var = 0.0
    for i in range(H):
        for j in range(H):
            lo_, hi_ = min(i, j), max(i, j)
            var += float((Z_ @ np.linalg.matrix_power(T_, hi_ - lo_) @ Ps_[lo_] @ Z_.T).item())
        var += H_
    return float(np.sum(fc_.predicted_mean)), float(np.sqrt(var))


from scipy import optimize


def posterior_sm(series):
    """Every grid pair at its own best noise scale, through statsmodels:
    (qL, qS, log likelihood, n, quarter mean, quarter sd), and the weights."""
    out = []
    for qL in [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10]:
        for qS in [0, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1]:
            r1 = at(series, 1.0, qL, qS)
            v = r1.forecasts_error[0, 13:]
            F = r1.forecasts_error_cov[0, 0, 13:]
            n = len(v)
            s2e = float(np.sum(v * v / F) / n)
            rs = at(series, s2e, s2e * qL, s2e * qS)
            loc, scale = quarter(rs)
            out.append((qL, qS, rs.llf, n, loc, scale))
    ll = np.array([r[2] for r in out])
    w = np.exp(ll - ll.max())
    return out, w / w.sum()


def exact_hdi(comps, w, mass):
    """The level set {p >= k} of the mixture holding `mass`, solved with
    scipy's t density and CDF and root finders: equal density at both ends,
    mass from the CDF, every component kept."""
    def pdf(x):
        return float(sum(wi * stats.t.pdf(x, c[3], loc=c[4], scale=c[5]) for c, wi in zip(comps, w)))

    def cdf(x):
        return float(sum(wi * stats.t.cdf(x, c[3], loc=c[4], scale=c[5]) for c, wi in zip(comps, w)))

    mean = float(np.sum(w * np.array([c[4] for c in comps])))
    span = 30 * max(c[5] for c in comps)
    mode = optimize.minimize_scalar(lambda x: -pdf(x), bounds=(mean - span / 6, mean + span / 6),
                                    method="bounded", options={"xatol": 1e-10}).x
    top = pdf(mode)

    def ends(k):
        a = optimize.brentq(lambda x: pdf(x) - k, mode - span, mode, xtol=1e-12)
        b = optimize.brentq(lambda x: pdf(x) - k, mode, mode + span, xtol=1e-12)
        return a, b

    k = optimize.brentq(lambda k: (lambda e: cdf(e[1]) - cdf(e[0]))(ends(k)) - mass,
                        top * 1e-9, top * (1 - 1e-12), xtol=top * 1e-15)
    return ends(k)


post = d["posterior"]
rebuilt, wt = posterior_sm(y)
bc = {(c["qL"], c["qS"]): c for c in post["comps"]}
for (qL, qS, ll, n, loc, scale), w_ in zip(rebuilt, wt):
    c = bc[(qL, qS)]
    close(f"posterior llc at qL={qL} qS={qS}", c["llc"], ll, 1e-6)
    close(f"posterior weight at qL={qL} qS={qS}", c["w"], w_, 1e-6)
    close(f"posterior location at qL={qL} qS={qS}", c["loc"], loc, 1e-6)
    close(f"posterior scale at qL={qL} qS={qS}", c["scale"], scale, 1e-6)
    if c["nu"] != n:
        bad.append(f"posterior nu at qL={qL} qS={qS}: browser {c['nu']} statsmodels {n}")
locs = np.array([r[4] for r in rebuilt])
scales = np.array([r[5] for r in rebuilt])
nus = np.array([r[3] for r in rebuilt], dtype=float)
mix_mean = float(np.sum(wt * locs))
mix_sd = float(np.sqrt(np.sum(wt * (scales ** 2 * nus / (nus - 2) + locs ** 2)) - mix_mean ** 2))
close("posterior mean", post["mean"], mix_mean, 1e-6)
close("posterior sd", post["sd"], mix_sd, 1e-6)
# HDIs solved exactly, to a hundredth of a load.
for mass in (50, 80, 95):
    a, b = exact_hdi(rebuilt, wt, mass / 100)
    ba, bb = post["hdi"][str(mass)]
    if abs(ba - a) > 0.01 or abs(bb - b) > 0.01:
        bad.append(f"{mass}% HDI: browser [{ba:.4f}, {bb:.4f}] scipy [{a:.4f}, {b:.4f}]")
h95 = post["hdi"]["95"]
print(f"posterior: mean {post['mean']:.1f}, sd {post['sd']:.2f}, 95% HDI [{h95[0]:.2f}, {h95[1]:.2f}], "
      f"top weight {wt.max():.3f} (single grid fit {d['total']:.1f} +/- {1.96 * d['totalSd']:.1f})")

# 5. The backtest as issued: each quarter's posterior refit on the months
#    before it, its 95% HDI solved exactly, the verdict, and any lane that
#    first ran in that quarter, read from the raw weekly loads.
def to_months(weekly, months=60, weeks=260):
    per = weeks / months
    out = np.zeros(months)
    for t, v in enumerate(weekly):
        a, b = float(t), float(t + 1)
        m = int(a // per)
        while a < b - 1e-12 and m < months:
            end = min(b, (m + 1) * per)
            out[m] += v * (end - a)
            a, m = end, m + 1
    return out


lane_months = [to_months(row) for row in d["loads"]]
covered = 0
for row in d["issued"]:
    o = row["origin"]
    comps_o, w_o = posterior_sm(y[:o])
    a, b = exact_hdi(comps_o, w_o, 0.95)
    actual = float(np.sum(y[o:o + H]))
    inside = a <= actual <= b
    covered += inside
    close(f"issued {o} mean", row["mean"], float(np.sum(w_o * np.array([c[4] for c in comps_o]))), 1e-6)
    if abs(row["hdi95"][0] - a) > 0.01 or abs(row["hdi95"][1] - b) > 0.01:
        bad.append(f"issued {o} 95% HDI: browser {np.round(row['hdi95'], 4)} scipy [{a:.4f}, {b:.4f}]")
    if row["inside"] != inside:
        bad.append(f"issued {o}: browser says inside={row['inside']}, scipy says {inside} ({actual} vs [{a:.3f}, {b:.3f}])")
    new = [j for j, lm in enumerate(lane_months) if lm[:o].sum() == 0 and lm[o:o + H].sum() > 0]
    if sorted(x["lane"] for x in row["launch"]) != new:
        bad.append(f"issued {o}: browser launch lanes {[x['lane'] for x in row['launch']]}, recomputed {new}")
if covered != d["covered"]:
    bad.append(f"coverage: browser {d['covered']}, recomputed {covered}")
print(f"backtest as issued: {covered} of {len(d['issued'])} quarters inside the 95% HDI issued before them")

if bad:
    print("MISMATCH")
    for b in bad:
        print("  " + b)
    sys.exit(1)
print("OK")
