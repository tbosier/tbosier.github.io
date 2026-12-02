"""Discounting and debt arithmetic. Pure functions, vectorized over numpy arrays."""
from __future__ import annotations

import numpy as np


def annuity_factor(rate, years):
    """Payment per dollar borrowed, level payments, end of year.

    rate == 0 is handled as the limit 1/years.
    """
    rate = np.asarray(rate, dtype=float)
    years = np.asarray(years, dtype=float)
    with np.errstate(divide="ignore", invalid="ignore"):
        af = rate / (1.0 - (1.0 + rate) ** (-years))
    return np.where(rate == 0, 1.0 / years, af)


def annual_debt_service(principal, rate, years):
    return np.asarray(principal, dtype=float) * annuity_factor(rate, years)


def pv_level(amount, rate, start, end):
    """Present value at t=0 of `amount` paid at the end of each year start..end inclusive."""
    t = np.arange(start, end + 1, dtype=float)
    rate = np.asarray(rate, dtype=float)[..., None]
    disc = (1.0 + rate) ** (-t)
    return np.asarray(amount, dtype=float) * disc.sum(axis=-1)


def pv_growing(amount, growth, rate, start, end):
    """PV of a flow that is `amount` in year `start` and grows at `growth` a year."""
    t = np.arange(start, end + 1, dtype=float)
    growth = np.asarray(growth, dtype=float)[..., None]
    rate = np.asarray(rate, dtype=float)[..., None]
    flows = (1.0 + growth) ** (t - start) * (1.0 + rate) ** (-t)
    return np.asarray(amount, dtype=float) * flows.sum(axis=-1)


def pv_spread(total, rate, start, years):
    """PV of `total` spent evenly over `years` years beginning in year `start` (end-of-year)."""
    t = np.arange(start, start + years, dtype=float)
    rate = np.asarray(rate, dtype=float)[..., None]
    return np.asarray(total, dtype=float) / years * ((1.0 + rate) ** (-t)).sum(axis=-1)


def sandbox(cost_per_mile=175e6, miles=240, trips=8e6, fare=100.0, rate=0.05, years=40):
    """The user's back-of-envelope sandbox, reproduced exactly."""
    capex = cost_per_mile * miles
    revenue = trips * fare
    debt = float(annual_debt_service(capex, rate, years))
    return {
        "construction_cost": capex,
        "annual_ticket_revenue": revenue,
        "annual_debt_service": debt,
        "revenue_less_debt_service": revenue - debt,
    }
