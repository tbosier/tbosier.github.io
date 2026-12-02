import numpy as np
import pytest

from hsr import air_curve as ac
from hsr import model, params


# ------------------------------------------------------------ air-share curve

def test_conjugate_fit_recovers_known_line():
    rng = np.random.default_rng(1)
    T = rng.uniform(1.5, 4.5, 4000)
    y = 1.0 - 1.2 * (T - ac.T0) + rng.normal(0, 0.3, T.size)
    post = ac.fit(T, ac.expit(y))
    assert post.m[0] == pytest.approx(1.0, abs=0.03)
    assert post.m[1] == pytest.approx(-1.2, abs=0.03)
    assert np.sqrt(post.b / (post.a - 1)) == pytest.approx(0.3, abs=0.02)


def test_predictive_interval_ordered_and_matches_draws():
    df = ac.load("data/processed/air_rail_share.csv")
    post = ac.fit(df.rail_time_h, df.rail_share_air_rail)
    lo, mid, hi = post.interval([1.4, 2.5, 3.5], 0.9)
    assert np.all(lo < mid) and np.all(mid < hi)
    rng = np.random.default_rng(2)
    draws = post.sample_share(np.full(200_000, 2.5), rng)
    assert np.mean((draws >= lo[1]) & (draws <= hi[1])) == pytest.approx(0.9, abs=0.005)


def test_share_falls_with_rail_time():
    df = ac.load("data/processed/air_rail_share.csv")
    post = ac.fit(df.rail_time_h, df.rail_share_air_rail)
    assert post.m[1] < 0


def test_leave_one_pair_out_meets_criterion_c51():
    # PLAN C5.1 is stated per city pair: at least 7 in 10 held-out pairs covered.
    df = ac.load("data/processed/air_rail_share.csv")
    loo = ac.leave_one_pair_out(df)
    assert loo.groupby("city_pair").covered.all().mean() >= 0.7


# ------------------------------------------------------------ parameters

def test_every_parameter_has_class_and_source():
    for p in params.PARAMS:
        assert p.cls in {"observed", "estimated", "assumed", "policy"}, p.name
        assert len(p.source) > 10, p.name


def test_lognormal_quantile_parameterization():
    p = params.P("x", "assumed", "lognormal_q", (9.0, 16.5), "", "test source here")
    x = p.sample(np.random.default_rng(3), 400_000)
    assert np.quantile(x, 0.05) == pytest.approx(9.0, rel=0.01)
    assert np.quantile(x, 0.95) == pytest.approx(16.5, rel=0.01)


# ------------------------------------------------------------ model

def test_same_seed_same_answer():
    a = model.simulate(500, seed=7)
    b = model.simulate(500, seed=7)
    np.testing.assert_array_equal(a["bcr"], b["bcr"])
    c = model.simulate(500, seed=8)
    assert not np.array_equal(a["bcr"], c["bcr"])


@pytest.mark.parametrize("structure", ["S1", "S2"])
def test_fare_elasticity_matches_sampled_value(structure):
    # Elasticity at each draw's own reference fare ($125 in S1, the sponsor's in S2).
    n, h = 400, 0.01
    mid = model.simulate(n, structure=structure)
    F0 = mid["fare_ref"]
    lo = model.simulate(n, structure=structure, fare=F0 - h)
    hi = model.simulate(n, structure=structure, fare=F0 + h)
    eps = (hi["riders_y10"] - lo["riders_y10"]) / (2 * h) * F0 / mid["riders_y10"]
    np.testing.assert_allclose(eps, mid["_params"]["fare_elasticity"], rtol=1e-4)


@pytest.mark.parametrize("structure", ["S1", "S2"])
def test_consumer_surplus_derivative_is_minus_ridership(structure):
    # Envelope theorem for the log-sum: dCS/dF = -riders, induced trips included.
    n, h = 300, 0.01
    mid = model.simulate(n, structure=structure)
    F0 = mid["fare_ref"]
    lo = model.simulate(n, structure=structure, fare=F0 - h)
    hi = model.simulate(n, structure=structure, fare=F0 + h)
    dcs = (hi["cs_y10"] - lo["cs_y10"]) / (2 * h)
    np.testing.assert_allclose(-dcs, mid["riders_y10"] * 1e6, rtol=1e-4)


def test_capex_pv_at_zero_rate_is_total():
    o = model.simulate(300, social_rate=0.0, capex_b=30.0)
    np.testing.assert_allclose(o["pv_capex_soc_b"], 30.0, rtol=1e-12)


def test_flags_agree_with_values():
    o = model.simulate(2000)
    np.testing.assert_array_equal(o["v2"], o["npv_fin_b"] > 0)
    np.testing.assert_array_equal(o["v3"], o["bcr"] > 1)
    np.testing.assert_array_equal(o["v1"], o["pv_nocf_b"] > 0)


def test_more_demand_never_hurts_and_more_capex_never_helps():
    base = model.simulate(1000, capex_b=30.0)
    more = model.simulate(1000, capex_b=30.0, demand_mult=1.5)
    dear = model.simulate(1000, capex_b=45.0)
    assert np.all(more["riders_y10"] > base["riders_y10"])
    assert np.all(dear["npv_soc_b"] < base["npv_soc_b"])


def test_sponsor_face_value_reproduces_lek_2029_in_level():
    # With q = 1 and the reference fare, S2 riders equal the L.E.K. path once ramped up.
    o = model.simulate(200, structure="S2", ref_ratio=1.0, overrides={"market_growth": 0.015})
    yr = o["opening_year"] + 9   # opening_year is the first year of service
    np.testing.assert_allclose(o["riders_y10"], model.lek_path(yr, growth_after=0.015), rtol=1e-6)


def test_energy_scale_is_physical():
    o = model.simulate(1000)
    # 100-300 GWh/yr: tens of trains a day over 240 miles at ~0.04 kWh per seat-km
    assert 50 < np.median(o["gwh_y10"]) < 400


def test_rolling_stock_bought_when_needed_and_replaced_after_30_years():
    # Thin demand: no expansion, so the only purchase is replacing the opening
    # 15 trainsets in operating year 31, outside the 30-year social window and
    # inside the 50-year financial one.
    o = model.simulate(300, demand_mult=0.05, overrides={"wacc_real": 0.0, "trainset_cost_m": 75.0})
    np.testing.assert_allclose(o["pv_rs_soc_b"], 0.0, atol=1e-12)
    np.testing.assert_allclose(o["pv_rs_fin_b"], 15 * 75e6 / 1e9, rtol=1e-12)


def test_reference_class_matches_full_sample_moments():
    rng = np.random.default_rng(9)
    x = model._lognormal_mean_sd(rng, 0.605, 0.524, 400_000)
    assert x.mean() == pytest.approx(0.605, rel=0.01)
    assert x.std() == pytest.approx(0.524, rel=0.02)


def test_bcr_follows_usdot_convention_and_agrees_with_npv_sign():
    o = model.simulate(2000)
    num = o["pv_cs_b"] + o["pv_fare_b"] + o["pv_crash_b"] + o["pv_wider_b"] + o["pv_resid_b"] - o["pv_om_soc_b"]
    np.testing.assert_allclose(o["bcr"], num / o["pv_capex_soc_b"], rtol=1e-10)
    np.testing.assert_array_equal(o["bcr"] > 1, o["npv_soc_b"] > 0)


def test_sponsor_path_stops_its_own_growth_after_2050():
    y = np.array([2050.0, 2060.0])
    p = model.lek_path(y, growth_after=0.0)
    assert p[0] == pytest.approx(13.6) and p[1] == pytest.approx(13.6)
