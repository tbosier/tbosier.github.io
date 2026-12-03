"""Rail share of the air+rail market as a function of rail travel time.

Model: logit(share_i) = a + b * (T_i - T0) + e_i, e_i ~ N(0, sigma^2).
Prior: Normal-Inverse-Gamma, conjugate, so the posterior and the posterior
predictive (a Student-t on the logit scale) are exact. No sampler needed.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd
from scipy import stats

T0 = 2.5  # hours; centering constant so a is the logit share at 2.5 h


def logit(p):
    p = np.clip(np.asarray(p, dtype=float), 1e-12, 1 - 1e-12)
    return np.log(p / (1 - p))


def expit(x):
    x = np.clip(np.asarray(x, dtype=float), -700.0, 700.0)  # avoid overflow warnings; exact in float64
    return 1.0 / (1.0 + np.exp(-x))


@dataclass(frozen=True)
class NIG:
    m: np.ndarray  # posterior mean of (a, b)
    V: np.ndarray  # posterior scale matrix (cov = sigma^2 V)
    a: float       # inverse-gamma shape
    b: float       # inverse-gamma scale

    def predictive(self, T):
        """Student-t predictive on the logit scale at times T: (df, loc, scale)."""
        T = np.atleast_1d(np.asarray(T, dtype=float))
        X = np.column_stack([np.ones_like(T), T - T0])
        loc = X @ self.m
        s2 = self.b / self.a * (1.0 + np.einsum("ij,jk,ik->i", X, self.V, X))
        return 2 * self.a, loc, np.sqrt(s2)

    def interval(self, T, level=0.9):
        df, loc, sc = self.predictive(T)
        q = stats.t.ppf([(1 - level) / 2, (1 + level) / 2], df)
        return expit(loc + q[0] * sc), expit(loc), expit(loc + q[1] * sc)

    def sample_share(self, T, rng):
        """One predictive draw of the share for each element of T."""
        df, loc, sc = self.predictive(T)
        return expit(loc + sc * rng.standard_t(df, size=loc.shape))


# Weakly informative prior: shares between ~12% and ~88% at 2.5 h are all
# plausible a priori (a ~ N(0, 1^2 * sigma^2/...)); slope sign is not imposed.
PRIOR = dict(m0=np.array([0.0, 0.0]), V0=np.diag([4.0, 4.0]), a0=2.0, b0=0.5)


def fit(T, share, prior=PRIOR) -> NIG:
    T = np.asarray(T, dtype=float)
    y = logit(share)
    X = np.column_stack([np.ones_like(T), T - T0])
    V0inv = np.linalg.inv(prior["V0"])
    Vn = np.linalg.inv(V0inv + X.T @ X)
    mn = Vn @ (V0inv @ prior["m0"] + X.T @ y)
    an = prior["a0"] + len(y) / 2
    bn = prior["b0"] + 0.5 * (y @ y + prior["m0"] @ V0inv @ prior["m0"] - mn @ np.linalg.inv(Vn) @ mn)
    return NIG(mn, Vn, an, float(bn))


def load(path):
    df = pd.read_csv(path)
    return df[["city_pair", "rail_time_h", "rail_share_air_rail", "year"]].copy()


def leave_one_pair_out(df, level=0.9):
    """Hold out every observation of one city pair at a time (pairs repeat across years)."""
    rows = []
    for pair in df.city_pair.unique():
        train = df[df.city_pair != pair]
        test = df[df.city_pair == pair]
        post = fit(train.rail_time_h, train.rail_share_air_rail)
        lo, mid, hi = post.interval(test.rail_time_h.values, level)
        for (_, r), l, m, h in zip(test.iterrows(), lo, mid, hi):
            rows.append(dict(city_pair=pair, year=r.year, rail_time_h=r.rail_time_h,
                             observed=r.rail_share_air_rail, pred_mid=m, lo=l, hi=h,
                             covered=bool(l <= r.rail_share_air_rail <= h)))
    return pd.DataFrame(rows)
