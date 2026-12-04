import numpy as np

from hsr.hdi import hdi, summary


def test_hdi_uniform_has_95_percent_width():
    x = np.linspace(0, 1, 100001)
    lo, hi = hdi(x)
    assert abs((hi - lo) - 0.95) < 1e-4


def test_hdi_normal_matches_196():
    x = np.random.default_rng(1).normal(size=400000)
    lo, hi = hdi(x)
    assert abs(lo + 1.96) < 0.02 and abs(hi - 1.96) < 0.02


def test_hdi_skewed_is_shorter_than_equal_tails():
    x = np.random.default_rng(2).lognormal(0, 1, 200000)
    lo, hi = hdi(x)
    a, b = np.quantile(x, [0.025, 0.975])
    assert hi - lo < b - a and lo < a
    assert np.mean((x >= lo) & (x <= hi)) >= 0.95


def test_summary_keys():
    s = summary([1.0, 2.0, 3.0])
    assert s["median"] == 2.0 and s["mean"] == 2.0
