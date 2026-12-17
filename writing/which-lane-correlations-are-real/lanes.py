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
        slide = np.resize(rng.permutation(2 * weeks), lanes)
        rows = (np.arange(weeks)[:, None] + slide) % weeks
        rows = np.where(slide < weeks, rows, rows[::-1])
        C = correlation(X[rows, np.arange(lanes)])
        top.append(np.linalg.eigvalsh(C)[-1])
        pair.append(np.abs(np.triu(C, 1)).max())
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
    """Weekly rate changes in, weeks down and lanes across."""
    if not np.isfinite(changes).all() or (changes.std(axis=0) == 0).any():
        raise ValueError("fill the gaps and drop any lane that never moves")
    X = take_out_market(steady_weeks(changes))
    edge, pair_line = shuffled_lines(X, rng)
    C = correlation(X)
    groups = int((np.linalg.eigvalsh(C) > edge).sum())
    couples = np.argwhere(np.abs(np.triu(C, 1)) > pair_line)
    return clean(C, edge), groups, couples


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
            "pairs_over_0.3": np.mean(pairs), "pairs_5_95": np.percentile(pairs, [5, 95]),
            "largest_r": np.mean(biggest), "top_eigenvalue": np.mean(top),
            "share_of_runs_past_edge": np.mean(np.array(top) > EDGE),
            "zero_eigenvalues": np.mean(zero)}


def find_the_pairs(runs=200):
    truth = true_correlation()[PAIRS] > 0
    northwest = (PAIRS[0] >= 75) & (PAIRS[1] < 85)
    raw_curve, clean_curve, rules, found, extra = [], [], [], [], []
    for seed in range(runs):
        C = correlation(fake_weeks(np.random.default_rng(seed), true_correlation()))
        found.append(past(C))
        K = clean(C, EDGE)
        raw, cleaned = np.abs(C[PAIRS]), np.abs(K[PAIRS])
        # The same list of 500 if you only want lanes that move the same way,
        # and how many Pacific Northwest pairs the cleaned list ever contains.
        extra.append((truth[np.argsort(-C[PAIRS])[:500]].mean(),
                      truth[np.argsort(-K[PAIRS])[:500]].mean(),
                      northwest[np.argsort(-cleaned)[:500]].sum()))
        raw_hits = np.cumsum(truth[np.argsort(-raw)])
        clean_hits = np.cumsum(truth[np.argsort(-cleaned)])
        raw_curve.append([raw_hits[n - 1] / n for n in LIST_LENGTHS])
        clean_curve.append([clean_hits[n - 1] / n for n in LIST_LENGTHS])

        p = p_values(raw, WEEKS)
        ranked = np.sort(p)
        passes = np.nonzero(ranked <= 0.05 * np.arange(1, len(p) + 1) / len(p))[0]
        lengths = [(raw > 0.3).sum(), (p < 0.05 / len(p)).sum(),
                   passes[-1] + 1 if len(passes) else 0]
        rules.append([(n, raw_hits[n - 1] if n else 0, clean_hits[n - 1] if n else 0)
                      for n in lengths])
    rules = np.mean(rules, axis=0)
    names = ["r over 0.3", "Bonferroni", "false discovery rate"]
    same_raw, same_clean, missed = np.mean(extra, axis=0)
    return {"real_pairs": int(truth.sum()), "list_lengths": LIST_LENGTHS,
            "first_500_same_direction": {"raw": same_raw, "cleaned": same_clean},
            "northwest_pairs_in_first_500": missed,
            "raw_share_real": np.mean(raw_curve, axis=0),
            "clean_share_real": np.mean(clean_curve, axis=0),
            "eigenvalues_past_edge": dict(zip(*map(np.ndarray.tolist, np.unique(found, return_counts=True)))),
            "rules": {name: {"listed": n, "real": a, "real_if_cleaned": b}
                      for name, (n, a, b) in zip(names, rules)}}


def build_the_book(runs=100):
    rows = []
    for seed in range(runs):
        rng = np.random.default_rng(seed)
        spread = rng.uniform(2, 6, LANES)          # weekly swing of each lane, in %
        X = fake_weeks(rng, true_correlation()) * spread
        truth = true_correlation() * np.outer(spread, spread)
        seen = np.outer(X.std(axis=0), X.std(axis=0))
        C = correlation(X)
        row = []
        for guess in (C, shrink(X), clean(C, EDGE)):
            share = calmest_book(guess * seen)
            row.append((swing(share, guess * seen), swing(share, truth), (share > 1e-4).sum()))
        even = np.full(LANES, 1 / LANES)
        row.append((np.nan, swing(even, truth), LANES))
        best = calmest_book(truth)
        row.append((swing(best, truth), swing(best, truth), (best > 1e-4).sum()))
        rows.append(row)
    rows = np.array(rows)
    names = ["raw", "shrunk", "cleaned", "even split", "perfect knowledge"]
    return {name: {"promised": rows[:, i, 0].mean(), "delivered": rows[:, i, 1].mean(),
                   "promised_5_95": np.percentile(rows[:, i, 0], [5, 95]),
                   "delivered_5_95": np.percentile(rows[:, i, 1], [5, 95]),
                   "lanes_used": rows[:, i, 2].mean()}
            for i, name in enumerate(names)}


def rates_with_memory(runs=100, carry=0.8):
    out = {}
    for name, C in (("unrelated", NOTHING), ("four groups", true_correlation())):
        rows = []
        for seed in range(runs):
            rng = np.random.default_rng(seed)
            rates = fake_weeks(rng, C, carry=carry)
            row = []
            for X in (rates, np.diff(rates, axis=0)):
                R = correlation(X)
                edge = shuffled_lines(X, rng)[0]
                row += [(np.abs(R[PAIRS]) > 0.3).sum(), past(R, noise_edge(LANES, len(X))),
                        edge, past(R, edge), past(R, edge) > 0]
            rows.append(row)
        keys = ["pairs_over_0.3", "past_textbook_edge", "shuffled_edge", "past_shuffled_edge",
                "share_of_runs_past_shuffled_edge"]
        mean = np.mean(rows, axis=0)
        out[name] = {"rates": dict(zip(keys, mean[:5])), "weekly changes": dict(zip(keys, mean[5:]))}
    return out


def jumpy_weeks(runs=100):
    """One week in ten, every lane swings three times as hard, each in its
    own direction. Nobody is related to anybody, or only the four groups are."""
    out = {}
    for name, C in (("unrelated", NOTHING), ("four groups", true_correlation())):
        rows = []
        for seed in range(runs):
            rng = np.random.default_rng(seed)
            X = fake_weeks(rng, C) * np.where(rng.random(WEEKS) < 0.1, 3, 1)[:, None]
            row = []
            for data in (X, steady_weeks(X)):
                R = correlation(data)
                row += [past(R), past(R, shuffled_lines(data, rng)[0])]
            rows.append(row)
        mean = np.mean(rows, axis=0)
        out[name] = {"as they come": {"past_textbook_edge": mean[0], "past_shuffled_edge": mean[1]},
                     "steadied": {"past_textbook_edge": mean[2], "past_shuffled_edge": mean[3]}}
    return out


def lone_pair(runs=100, rho=0.85):
    """Two lanes that nearly move as one, and nobody else related. Which of
    the two lines notices, and does it name the right pair?"""
    C = np.eye(LANES)
    C[0, 1] = C[1, 0] = rho
    seen = []
    for seed in range(runs):
        rng = np.random.default_rng(seed)
        X = fake_weeks(rng, C)
        R = correlation(X)
        values, vectors = np.linalg.eigh(R)
        named = any(set(np.argsort(-np.abs(vectors[:, k]))[:2]) == {0, 1}
                    for k in np.nonzero(values > EDGE)[0])
        seen.append((past(R) > 0, named, abs(R[0, 1]) > shuffled_lines(X, rng)[1]))
    alarm, named, couple = np.mean(seen, axis=0)
    return {"rho": rho, "true_eigenvalue": 1 + rho, "runs_past_edge": alarm,
            "runs_edge_named_the_pair": named, "runs_pair_line_caught_it": couple}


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
    truth = true_correlation()[PAIRS] > 0
    lone = np.eye(LANES)
    lone[0, 1] = lone[1, 0] = 0.85

    def real(C):
        return truth[np.argsort(-np.abs(C[PAIRS]))[:500]].mean()
    lists, alarms, books = [], [], []
    for seed in range(runs):
        rng = np.random.default_rng(seed)
        X, cov = messy_weeks(rng, true_correlation())
        less_average = X - X.mean(axis=1, keepdims=True)
        cleaned, groups, _ = recipe(X, rng)
        leaning = np.linalg.eigh(correlation(steady_weeks(X)))[1][:, -1] > 0
        lists.append((real(correlation(X)), real(correlation(less_average)),
                      real(correlation(take_out_market(X))),
                      real(correlation(take_out_market(steady_weeks(X)))), real(cleaned), groups,
                      max(leaning.mean(), 1 - leaning.mean())))

        _, groups, couples = recipe(messy_weeks(rng, NOTHING)[0], rng)
        found = recipe(messy_weeks(rng, lone)[0], rng)[2].tolist()
        alarms.append((groups > 0, len(couples) > 0, [0, 1] in found))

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
            "false_alarm_groups": b[0], "false_alarm_couples": b[1], "lone_pair_found": b[2],
            "book": {"raw": {"promised": c[0], "delivered": c[1]},
                     "shrunk": {"promised": c[2], "delivered": c[3]},
                     "cleaned": {"promised": c[4], "delivered": c[5]},
                     "perfect knowledge": {"delivered": c[6]}}}


def faintest_group(runs=200, size=20):
    """How strong a group of 20 lanes must be before its eigenvalue shows."""
    q, rows = LANES / WEEKS, []
    for rho in (0, 0.025, 0.05, 0.075, 0.1, 0.15, 0.2, 0.25, 0.3):
        C = np.eye(LANES)
        C[:size, :size] = rho
        np.fill_diagonal(C, 1)
        top = [np.linalg.eigvalsh(correlation(fake_weeks(np.random.default_rng(s), C)))[-1]
               for s in range(runs)]
        rows.append({"rho": rho, "true": 1 + (size - 1) * rho, "seen": np.mean(top),
                     "seen_5_95": np.percentile(top, [5, 95])})

    # Of the ten heaviest lanes in the basket that set off the alarm, how many
    # belong to the Pacific Northwest?
    named = []
    C = np.eye(40)
    C[:10, :10] = 0.12
    np.fill_diagonal(C, 1)
    for s in range(runs):
        values, vectors = np.linalg.eigh(correlation(fake_weeks(np.random.default_rng(s), C)))
        if values[-1] > noise_edge(40, WEEKS):
            named.append((np.argsort(-np.abs(vectors[:, -1]))[:10] < 10).sum())

    # The Pacific Northwest, first buried in all 200 lanes, then looked at
    # inside a set of 40.
    def hit_rate(lanes, weeks):
        C = np.eye(lanes)
        C[:10, :10] = 0.12
        np.fill_diagonal(C, 1)
        return np.mean([past(correlation(fake_weeks(np.random.default_rng(s), C, weeks)),
                             noise_edge(lanes, weeks)) > 0 for s in range(runs)])

    def all_four(weeks):
        return np.mean([past(correlation(fake_weeks(np.random.default_rng(s), true_correlation(), weeks)),
                             noise_edge(LANES, weeks)) >= 4 for s in range(runs)])
    return {"threshold_rho": np.sqrt(q) / (size - 1), "sweep": rows,
            "four_past_edge": {"2_years": all_four(104), "10_years": all_four(520)},
            "northwest": {"among_200_lanes": hit_rate(200, WEEKS), "among_40_lanes": hit_rate(40, WEEKS),
                          "right_lanes_in_top_ten": np.mean(named),
                          "among_200_lanes_10_years": hit_rate(200, 520),
                          "false_alarm_40_lanes": np.mean([
                              past(correlation(fake_weeks(np.random.default_rng(s), np.eye(40))),
                                   noise_edge(40, WEEKS)) > 0 for s in range(runs)])}}


def plain(x):
    if isinstance(x, dict):
        return {str(k): plain(v) for k, v in x.items()}
    if isinstance(x, (list, tuple, np.ndarray)):
        return [plain(v) for v in x]
    if isinstance(x, (float, np.floating)):
        return None if np.isnan(x) else round(float(x), 4)
    return int(x) if isinstance(x, np.integer) else x


if __name__ == "__main__":
    results = plain({"lanes": LANES, "weeks": WEEKS, "pairs": len(PAIRS[0]), "edge": EDGE,
                     "unrelated": unrelated_lanes(), "pairs_test": find_the_pairs(),
                     "book": build_the_book(), "memory": rates_with_memory(),
                     "jumpy": jumpy_weeks(), "lone_pair": lone_pair(),
                     "messy": recipe_on_messy_weeks(),
                     "limit": faintest_group()})
    text = json.dumps(results, indent=1)
    if "--json" in sys.argv:
        with open("results.json", "w") as f:
            f.write(text + "\n")
    print(text)
