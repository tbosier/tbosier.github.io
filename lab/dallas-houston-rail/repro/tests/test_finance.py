import numpy as np
import pytest

from hsr import finance as f


def test_sandbox_reproduces_user_numbers():
    s = f.sandbox()
    assert round(s["construction_cost"] / 1e9, 1) == 42.0
    assert round(s["annual_ticket_revenue"] / 1e9, 2) == 0.80
    assert round(s["annual_debt_service"] / 1e9, 2) == 2.45
    assert round(s["revenue_less_debt_service"] / 1e9, 2) == -1.65


def test_each_10m_per_mile_adds_2_4b():
    a = f.sandbox(cost_per_mile=175e6)["construction_cost"]
    b = f.sandbox(cost_per_mile=185e6)["construction_cost"]
    assert b - a == pytest.approx(2.4e9)


def test_annuity_zero_rate_limit():
    assert f.annuity_factor(0.0, 40) == pytest.approx(1 / 40)
    assert f.annuity_factor(1e-9, 40) == pytest.approx(1 / 40, rel=1e-6)


def test_annuity_repays_loan():
    # A loan repaid with level payments has zero balance at the end.
    p, r, n = 1000.0, 0.07, 30
    pay = f.annual_debt_service(p, r, n)
    bal = p
    for _ in range(n):
        bal = bal * (1 + r) - pay
    assert abs(bal) < 1e-8


def test_pv_level_matches_annuity():
    # PV of the annuity payment over n years at r equals the principal.
    r, n = 0.05, 40
    assert f.pv_level(f.annuity_factor(r, n), r, 1, n) == pytest.approx(1.0)


def test_pv_growing_zero_growth_is_level():
    assert f.pv_growing(3.0, 0.0, 0.04, 5, 30) == pytest.approx(f.pv_level(3.0, 0.04, 5, 30))


def test_pv_spread_vectorized():
    r = np.array([0.0, 0.03])
    out = f.pv_spread(100.0, r, 1, 4)
    assert out[0] == pytest.approx(100.0)
    assert out[1] < 100.0
