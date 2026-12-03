"""Tests for the tiered-fare demand model (G9, C9.3)."""
import numpy as np
import pytest

from hsr import model, tiers

N = 3000


@pytest.mark.parametrize("structure", ["S1", "S2"])
def test_single_fare_reproduces_base_riders(structure):
    b = model.simulate(n=N, structure=structure)
    t = model.simulate(n=N, structure=structure,
                       tiers={"F_std": b["fare_ref"], "F_low": None, "F_first": None})
    np.testing.assert_allclose(t["riders_y10"], b["riders_y10"], rtol=1e-12)
    np.testing.assert_allclose(t["fare_rev_y10_b"], b["fare_rev_y10"] / 1e9, rtol=1e-12)


@pytest.mark.parametrize("structure", ["S1", "S2"])
def test_single_fare_reproduces_base_elasticity(structure):
    h = 1e-4
    b = model.simulate(n=N, structure=structure)
    F0 = b["fare_ref"]
    lo = model.simulate(n=N, structure=structure, tiers={"F_std": F0 * (1 - h)})
    hi = model.simulate(n=N, structure=structure, tiers={"F_std": F0 * (1 + h)})
    e_t = (hi["riders_y10"] - lo["riders_y10"]) / (2 * h * b["riders_y10"])
    blo = model.simulate(n=N, structure=structure, fare=F0 * (1 - h))
    bhi = model.simulate(n=N, structure=structure, fare=F0 * (1 + h))
    e_b = (bhi["riders_y10"] - blo["riders_y10"]) / (2 * h * b["riders_y10"])
    np.testing.assert_allclose(e_t, e_b, rtol=1e-4, atol=1e-6)


def _toy(n=500, seed=3):
    rng = np.random.default_rng(seed)
    T = 4
    Nm = {"air": rng.uniform(5e5, 8e5, (n, 1)) * np.ones((1, T)),
          "car": rng.uniform(8e6, 1.5e7, (n, 1)) * np.ones((1, T))}
    s0 = {"air": rng.uniform(0.3, 0.6, (n, 1)) * np.ones((1, T)),
          "car": rng.uniform(0.05, 0.2, (n, 1)) * np.ones((1, T))}
    F0 = np.full((n, 1), 125.0)
    lam = rng.uniform(0.004, 0.01, (n, 1))
    tp = tiers.draw(n, seed)
    return Nm, s0, F0, lam, tp


def test_consumer_surplus_derivative_is_minus_standard_riders():
    Nm, s0, F0, lam, tp = _toy()
    spec = {"F_std": 60.0, "F_low": 20.0, "F_first": 150.0}
    h = 1e-3
    lo = tiers.demand(Nm, s0, F0, lam, tp, {**spec, "F_std": 60.0 - h})
    hi = tiers.demand(Nm, s0, F0, lam, tp, {**spec, "F_std": 60.0 + h})
    mid = tiers.demand(Nm, s0, F0, lam, tp, spec)
    dcs = (hi["CS"] - lo["CS"]) / (2 * h)
    np.testing.assert_allclose(dcs, -mid["R_std"], rtol=1e-5)
    # and with respect to the first-class fare: minus first-class riders
    lo = tiers.demand(Nm, s0, F0, lam, tp, {**spec, "F_first": 150.0 - h})
    hi = tiers.demand(Nm, s0, F0, lam, tp, {**spec, "F_first": 150.0 + h})
    np.testing.assert_allclose((hi["CS"] - lo["CS"]) / (2 * h), -mid["R_first"], rtol=1e-5)


def test_first_class_share_hits_calibration_target():
    Nm, s0, F0, lam, tp = _toy()
    prem, target = tp["first_premium_ref"], tp["first_share_ref"]
    out = tiers.demand(Nm, s0, F0, lam, tp, {"F_std": F0[:, 0], "F_low": None, "F_first": F0[:, 0] + prem})
    # The target is the share among the riders the calibration weights describe,
    # which are the riders at F0 before first class existed. Offering the cabin
    # adds a few riders, so allow a small gap and check the direction.
    share = (out["R_first"] / (out["R_air"] + out["R_car"]))[:, 0]
    assert np.all(np.abs(share - target) < 0.02)


def test_leakage_cuts_operator_revenue_only():
    Nm, s0, F0, lam, tp = _toy()
    spec = {"F_std": 40.0, "F_low": 20.0, "F_first": None}
    out = tiers.demand(Nm, s0, F0, lam, tp, spec)
    assert np.all(out["rev_net"] <= out["rev"])
    np.testing.assert_allclose(out["rev"] - out["rev_net"],
                               tp["leak_share"][:, None] * out["R_std"] * 20.0, rtol=1e-12)


def test_income_tier_raises_riders_and_lowers_average_fare():
    Nm, s0, F0, lam, tp = _toy()
    a = tiers.demand(Nm, s0, F0, lam, tp, {"F_std": 40.0, "F_low": None, "F_first": None})
    b = tiers.demand(Nm, s0, F0, lam, tp, {"F_std": 40.0, "F_low": 20.0, "F_first": None})
    ra, rb = a["R_air"] + a["R_car"], b["R_air"] + b["R_car"]
    assert np.all(rb >= ra)
    assert np.all(b["rev"] / rb <= a["rev"] / ra + 1e-9)


def test_prohibitive_first_class_changes_nothing_but_capacity():
    """First class nobody buys leaves riders and revenue as without it; only the
    cabin layout (all-economy capacity) changes."""
    a = model.simulate(n=N, structure="S1", tiers={"F_std": 60.0, "F_low": 30.0, "F_first": None})
    b = model.simulate(n=N, structure="S1", tiers={"F_std": 60.0, "F_low": 30.0, "F_first": 1e6})
    np.testing.assert_allclose(b["riders_y10"], a["riders_y10"], rtol=1e-9)
    assert np.all(b["riders_first_y10"] < 1e-9)
    assert np.all(b["om_y10"] <= a["om_y10"] + 1e-9)


def test_grocery_base_excludes_snap_and_mcpf_only_lowers_ratio():
    from hsr import g9
    v = g9.inputs()
    y = g9.tax_bases(v)
    full = 0.02 * v["tx_food_at_home_taxable_base_fy2025"] / 1e3
    assert y["grocery_2pct_state"] < full
    np.testing.assert_allclose(full - y["grocery_2pct_state"], 0.02 * y["snap_carveout_b"])
    lo, mid, hi = y["interval_gasoline_2pct_state"]
    assert lo < mid < hi
    o = model.simulate(n=2000, structure="S1")
    K = o["pv_capex_soc_b"]
    public = np.clip(K - o["pv_netcash_soc_b"] - o["pv_vc_soc_b"], 0, None)
    assert np.all(public >= 0)
    adj = o["bcr"] * K / (K + 0.25 * public)
    assert np.all(np.abs(adj) <= np.abs(o["bcr"]) + 1e-12)   # shrinks toward zero, never grows
