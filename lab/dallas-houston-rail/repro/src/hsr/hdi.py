"""Highest density interval and summary rows for Monte Carlo draws.

The 95% HDI here is the shortest interval that holds 95% of the draws. For a
skewed distribution it sits closer to the mode than the 2.5-97.5 percentile
interval does. It describes uncertainty in the model's inputs as encoded in
their distributions, not sampling error.
"""
from __future__ import annotations

import numpy as np


def hdi(x, mass=0.95):
    x = np.sort(np.asarray(x, dtype=float))
    x = x[np.isfinite(x)]
    n = len(x)
    if n == 0:
        return (float("nan"), float("nan"))
    k = int(np.ceil(mass * n))
    if k >= n:
        return (float(x[0]), float(x[-1]))
    widths = x[k - 1:] - x[: n - k + 1]
    i = int(np.argmin(widths))
    return (float(x[i]), float(x[i + k - 1]))


def summary(x, mass=0.95):
    """Mean, median and HDI over the finite draws (as site/model/funding.js does);
    p_pos is over all draws (a NaN draw is not positive); n_nonfinite counts the rest."""
    x = np.asarray(x, dtype=float)
    fin = x[np.isfinite(x)]
    lo, hi = hdi(fin, mass)
    return {"mean": float(np.mean(fin)) if len(fin) else float("nan"),
            "median": float(np.median(fin)) if len(fin) else float("nan"), "hdi_lo": lo, "hdi_hi": hi,
            "p_pos": float(np.mean(x > 0)), "n_nonfinite": int(len(x) - len(fin))}
