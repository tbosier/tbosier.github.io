"""Which of your lane correlations are real? Every number in the article, from scratch.

    python lanes.py            print the numbers
    python lanes.py --json     write results.json, which the charts read

NumPy only. The lanes, the brokerage and the rates are invented.
"""
import json
import sys

import numpy as np

LANES, WEEKS = 200, 104

# Four groups of lanes that really do move together, and how strongly.
# The other 115 lanes have nothing to do with anything.
GROUPS = [("California produce", 30, 0.25),
          ("Texas border", 25, 0.20),
          ("Midwest plants", 20, 0.20),
          ("Pacific Northwest", 10, 0.12)]


def true_correlation():
    C = np.eye(LANES)
    start = 0
    for _, size, rho in GROUPS:
        block = slice(start, start + size)
        C[block, block] = rho
        start += size
    np.fill_diagonal(C, 1.0)
    return C


def fake_weeks(rng, C, weeks=WEEKS, carry=0.0):
    """Weekly rate changes with true correlation C. `carry` is how much of
    this week's number is left over from last week."""
    warmup = 200 if carry else 0
    shocks = rng.standard_normal((weeks + warmup, len(C))) @ np.linalg.cholesky(C).T
    for t in range(1, len(shocks)):
        shocks[t] += carry * shocks[t - 1]
    return shocks[warmup:] * np.sqrt(1 - carry**2)


def standardize(X):
    return (X - X.mean(axis=0)) / X.std(axis=0)


def correlation(X):
    Z = standardize(X)
    return Z.T @ Z / len(Z)


def noise_edge(lanes, weeks):
    """Largest eigenvalue that pure noise should produce (Marchenko-Pastur)."""
    return (1 + np.sqrt(lanes / weeks)) ** 2


def clean(C, edge):
    """Keep the eigenvalues past the edge. Flatten the rest to their average."""
    values, vectors = np.linalg.eigh(C)
    noise = values <= edge
    values[noise] = values[noise].mean()
    cleaned = (vectors * values) @ vectors.T
    scale = np.sqrt(np.diag(cleaned))
    return cleaned / np.outer(scale, scale)


def shuffled_lines(X, rng, tries=100):
    """Two lines made from your own data: the largest eigenvalue, and the
    largest single correlation, that luck should produce. Slide each lane by
    a different number of weeks and run about half of them backward. Their
    histories survive, their links do not."""
    weeks, lanes = X.shape
    top, pair = [], []
    for _ in range(tries):
        slide = np.concatenate([rng.permutation(2 * weeks)
                                for _ in range(lanes // (2 * weeks) + 1)])[:lanes]
        rows = (np.arange(weeks)[:, None] + slide) % weeks
        rows = np.where(slide < weeks, rows, rows[::-1])
        C = correlation(X[rows, np.arange(lanes)])
        top.append(np.linalg.eigvalsh(C)[-1])
        pair.append(np.abs(C[slide[:, None] != slide]).max())
    return np.quantile(top, 0.95), np.quantile(pair, 0.95)


def steady_weeks(X):
    """Divide each week by its own spread across lanes, so one wild week
    cannot pass for a relationship."""
    Z = standardize(X)
    return Z / Z.std(axis=1, keepdims=True)


def take_out_market(X):
    """Remove the biggest shared swing, from each lane by as much as that
    lane follows it."""
    Z = standardize(X)
    market = np.linalg.eigh(Z.T @ Z)[1][:, -1:]
    return Z - (Z @ market) @ market.T


def recipe(changes, rng):
    """Weekly rate changes in, one row per week and one column per lane.
    Lanes are numbered from zero in the lists that come back."""
    changes = np.asarray(changes, dtype=float)
    if not np.isfinite(changes).all() or (changes.std(axis=0) == 0).any():
        raise ValueError("fill the gaps and drop any lane that never moves")
    X = take_out_market(steady_weeks(changes))
    edge, pair_line = shuffled_lines(X, rng)
    C = correlation(X)
    groups = int((np.linalg.eigvalsh(C) > edge).sum())
    a, b = np.triu_indices(len(C), 1)
    best_first = np.argsort(-clean(C, edge)[a, b])
    pairs = np.column_stack([a, b])[best_first]
    couples = np.argwhere(np.triu(C, 1) > pair_line)
    return pairs, groups, couples


def calmest_book(cov, steps=3000):
    """Split a freight budget across lanes so the total swings least. Shares
    are never negative: you cannot sell a lane you do not haul."""
    n = len(cov)
    step = 1 / np.linalg.eigvalsh(cov)[-1]
    share = look = np.full(n, 1 / n)
    momentum = 1.0
    for _ in range(steps):
        guess = look - step * (cov @ look)
        high = np.sort(guess)[::-1]
        excess = (np.cumsum(high) - 1) / np.arange(1, n + 1)
        new = np.maximum(guess - excess[np.nonzero(high > excess)[0][-1]], 0)
        faster = (1 + np.sqrt(1 + 4 * momentum**2)) / 2
        look = new + (momentum - 1) / faster * (new - share)
        share, momentum = new, faster
    return share


def swing(share, cov):
    return np.sqrt(share @ cov @ share)


def shrink(X):
    """Ledoit-Wolf (2004): pull every correlation toward zero by one amount."""
    Z = standardize(X)
    weeks, lanes = Z.shape
    C = Z.T @ Z / weeks
    spread = ((C - np.eye(lanes)) ** 2).sum()
    error = (((Z**2).sum(axis=1) ** 2).sum() / weeks - (C**2).sum()) / weeks
    pull = min(1.0, error / spread)
    return (1 - pull) * C + pull * np.eye(lanes)


# ---- The experiments ------------------------------------------------------

PAIRS = np.triu_indices(LANES, 1)
EDGE = noise_edge(LANES, WEEKS)
NOTHING = np.eye(LANES)
LIST_LENGTHS = [1, 5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500,
                600, 700, 800, 970, 1200, 1500, 2000]


def past(C, edge=EDGE):
    return int((np.linalg.eigvalsh(C) > edge).sum())


def p_values(r, weeks):
    """Chance of a correlation this large between two unrelated lanes. Exact
    for bell-curve data and an even number of weeks."""
    total, term = np.zeros_like(r), np.ones_like(r)
    for j in range(1, weeks // 2):
        total += term
        term = term * (2 * j - 1) / (2 * j) * (1 - r**2)
    return 1 - np.abs(r) * total


def unrelated_lanes(runs=400):
    pairs, biggest, top, zero, lean = [], [], [], [], []
    for seed in range(runs):
        C = correlation(fake_weeks(np.random.default_rng(seed), NOTHING))
        r, (values, vectors) = np.abs(C[PAIRS]), np.linalg.eigh(C)
        up = (vectors[:, -1] > 0).mean()
        lean.append(max(up, 1 - up))
        pairs.append((r > 0.3).sum())
        biggest.append(r.max())
        top.append(values[-1])
        zero.append((values < 1e-9).sum())
    return {"lanes_leaning_the_same_way_in_top_basket": np.mean(lean),
            "chance_past_0.3": p_values(np.array([0.3]), WEEKS)[0],
            "pairs_over_0.3": np.mean(pairs), "pairs_5_95": np.percentile(pairs, [5, 95]),
            "largest_r": np.mean(biggest), "top_eigenvalue": np.mean(top),
            "share_of_runs_past_edge": np.mean(np.array(top) > EDGE),
            "zero_eigenvalues": np.mean(zero)}


def find_the_pairs(runs=200):
    real = true_correlation()[PAIRS]
    truth = real > 0
    northwest = (PAIRS[0] >= 75) & (PAIRS[1] < 85)
    raw_curve, clean_curve, rules, found, missed, moves = [], [], [], [], [], []
    for seed in range(runs):
        C = correlation(fake_weeks(np.random.default_rng(seed), true_correlation()))
        found.append(past(C))
        K = clean(C, EDGE)
        raw, cleaned = C[PAIRS], K[PAIRS]
        # Where a real pair that happens to show 0.11 sits on the list, and an
        # unrelated pair that happens to show 0.3, before and after cleaning.
        before, after = (np.argsort(np.argsort(-r)) + 1 for r in (raw, cleaned))
        faint = (real == 0.25) & (np.abs(raw - 0.11) < 0.01)
        lucky = ~truth & (np.abs(raw - 0.30) < 0.02)
        moves.append([rank[who] for who in (faint, lucky) for rank in (before, after)])
        missed.append(northwest[np.argsort(-cleaned)[:500]].sum())
        raw_hits = np.cumsum(truth[np.argsort(-raw)])
        clean_hits = np.cumsum(truth[np.argsort(-cleaned)])
        raw_curve.append([raw_hits[n - 1] / n for n in LIST_LENGTHS])
        clean_curve.append([clean_hits[n - 1] / n for n in LIST_LENGTHS])

        # The 0.3 rule, and Bonferroni: a 5% chance of even one false pair.
        strict = ((raw > 0) & (p_values(raw, WEEKS) < 0.05 / len(raw))).sum()
        rules.append([(n, raw_hits[n - 1] if n else 0, clean_hits[n - 1] if n else 0)
                      for n in ((raw > 0.3).sum(), strict)])
    rules = np.mean(rules, axis=0)
    names = ["r over 0.3", "Bonferroni"]
    return {"real_pairs": int(truth.sum()), "list_lengths": LIST_LENGTHS,
            "typical_rank": dict(zip(["real_at_0.11_before", "real_at_0.11_after",
                                      "lucky_at_0.3_before", "lucky_at_0.3_after"],
                                     [np.median(np.concatenate(ranks)) for ranks in zip(*moves)])),
            "northwest_pairs_in_first_500": np.mean(missed),
            "raw_share_real": np.mean(raw_curve, axis=0),
            "clean_share_real": np.mean(clean_curve, axis=0),
            "eigenvalues_past_edge": dict(zip(*map(np.ndarray.tolist, np.unique(found, return_counts=True)))),
            "rules": {name: {"listed": n, "real": a, "real_if_cleaned": b}
                      for name, (n, a, b) in zip(names, rules)}}


def rates_with_memory(runs=100, carry=0.8):
    """Unrelated lanes whose rates carry 80% over from week to week: how many
    pairs look related, using the rates and then using their weekly changes."""
    rows = []
    for seed in range(runs):
        rates = fake_weeks(np.random.default_rng(seed), NOTHING, carry=carry)
        rows.append([(np.abs(correlation(X)[PAIRS]) > 0.3).sum()
                     for X in (rates, np.diff(rates, axis=0))])
    return dict(zip(["pairs_over_0.3_rates", "pairs_over_0.3_weekly_changes"], np.mean(rows, axis=0)))


def messy_weeks(rng, C, weeks=WEEKS):
    """Everything at once: a national market some lanes follow three times as
    closely as others, lanes whose own swings differ by up to three to one,
    weekly changes in rates that carry 80% over, and one week in ten three
    times as loud. Returns the weeks and their true covariance."""
    spread, follows = rng.uniform(2, 6, LANES), rng.uniform(0.4, 1.2, LANES)
    rates = fake_weeks(rng, C, weeks + 1, carry=0.8)
    market = fake_weeks(rng, np.eye(1), weeks + 1, carry=0.8)
    loud = np.where(rng.random(weeks) < 0.1, 3, 1)[:, None]
    X = np.diff(rates + market * follows, axis=0) / np.sqrt(0.4) * loud * spread
    return X, 1.8 * (C + np.outer(follows, follows)) * np.outer(spread, spread)


def recipe_on_messy_weeks(runs=100):
    # Every lane follows the market. "Real" means sharing a group on top of that.
    related = true_correlation() > 0
    truth = related[PAIRS]
    lone = np.eye(LANES)
    lone[0, 1] = lone[1, 0] = 0.85

    def real(C):
        return truth[np.argsort(-C[PAIRS])[:500]].mean()
    lists, alarms, books = [], [], []
    for seed in range(runs):
        rng = np.random.default_rng(seed)
        X, cov = messy_weeks(rng, true_correlation())
        less_average = X - X.mean(axis=1, keepdims=True)
        pairs, groups, _ = recipe(X, rng)
        leaning = np.linalg.eigh(correlation(steady_weeks(X)))[1][:, -1] > 0
        lists.append((real(correlation(X)), real(correlation(less_average)),
                      real(correlation(take_out_market(X))),
                      real(correlation(take_out_market(steady_weeks(X)))), 
                      related[tuple(pairs[:500].T)].mean(), groups,
                      max(leaning.mean(), 1 - leaning.mean())))

        _, groups, couples = recipe(messy_weeks(rng, NOTHING)[0], rng)
        found = recipe(messy_weeks(rng, lone)[0], rng)[2].tolist()
        alarms.append((groups > 0, len(couples) > 0, groups > 0 or len(couples) > 0, [0, 1] in found))

        seen = np.outer(X.std(axis=0), X.std(axis=0))
        row = []
        for guess in (correlation(X), shrink(X), clean(correlation(X), EDGE)):
            share = calmest_book(guess * seen)
            row += [swing(share, guess * seen), swing(share, cov)]
        books.append(row + [swing(calmest_book(cov), cov)])
    a, b, c = np.mean(lists, axis=0), np.mean(alarms, axis=0), np.mean(books, axis=0)
    return {"share_real_in_first_500": {"raw": a[0], "average subtracted": a[1],
                                        "market taken out": a[2], "and weeks steadied": a[3],
                                        "whole recipe": a[4]},
            "groups_found": a[5], "lanes_leaning_the_same_way_in_top_basket": a[6],
            "false_alarm_groups": b[0], "false_alarm_couples": b[1], "false_alarm_either": b[2],
            "lone_pair_found": b[3],
            "book": {"raw": {"promised": c[0], "delivered": c[1]},
                     "shrunk": {"promised": c[2], "delivered": c[3]},
                     "cleaned": {"promised": c[4], "delivered": c[5]},
                     "perfect knowledge": {"delivered": c[6]}}}


def small_table(runs=200):
    """The ten Pacific Northwest lanes in a table of 40. How often does a
    group clear the line, and how often does one when nothing is related?"""
    C = np.eye(40)
    C[:10, :10] = 0.12
    np.fill_diagonal(C, 1)
    line = noise_edge(40, WEEKS)

    def alarms(C):
        return np.mean([past(correlation(fake_weeks(np.random.default_rng(s), C)), line) > 0
                        for s in range(runs)])
    return {"northwest_among_40": alarms(C), "false_alarm_among_40": alarms(np.eye(40))}


def plain(x):
    if isinstance(x, dict):
        return {str(k): plain(v) for k, v in x.items()}
    if isinstance(x, (list, tuple, np.ndarray)):
        return [plain(v) for v in x]
    if isinstance(x, (float, np.floating)):
        return None if np.isnan(x) else round(float(x), 5)
    return int(x) if isinstance(x, np.integer) else x


if __name__ == "__main__":
    results = plain({"lanes": LANES, "weeks": WEEKS, "pairs": len(PAIRS[0]), "edge": EDGE,
                     "unrelated": unrelated_lanes(), "pairs_test": find_the_pairs(),
                     "memory": rates_with_memory(), "messy": recipe_on_messy_weeks(),
                     "small_table": small_table()})
    text = json.dumps(results, indent=1)
    if "--json" in sys.argv:
        with open("results.json", "w") as f:
            f.write(text + "\n")
    print(text)
