# Lab 3 — The Poisson Lab: Pricing an Alert Queue

## Goals

1. Compute Poisson probabilities by hand and by `distkit`, to four decimals.
2. Price a staffing decision with percentiles instead of the mean.
3. Fix a rate-scaling bug that double-counts arrivals.

## Warm-up drills (`Y ~ Po(4)`)

![The Galton board schematic: eleven coin flips become a binomial bell](ASSETS:galton-board.png)

Compute by hand where told, then confirm with code:

1. `P(Y = 0)` by hand from the PMF (calculator allowed for e^-4), then via `Poisson(4).pmf(0)`.
2. `P(Y = 4)` via code. Why is this the mode of the distribution?
3. `P(Y ≥ 7)` via `1 - cdf(6)` and via `scipy.stats.poisson.sf(6, 4)` — they must agree to four decimals.
4. The 95th percentile: find the smallest k with `P(Y ≤ k) ≥ 0.95`. Is it the mean?

```python
from distkit import Poisson
p = Poisson(4.0)
print(p.pmf(0), p.pmf(4), 1 - p.cdf(6), p.cdf(8))
```

## Core exercise: staffing an 8-hour shift

Alerts arrive at λ = 4 per hour; a shift is 8 hours. Answer with code, then fill the worksheet:

1. What is the distribution of alerts per shift? Give its mean and standard deviation.
2. Compute `P(shift > 40 alerts)` and `P(shift ≤ 25 alerts)` (a quiet shift).
3. Find the 95th percentile of shift volume and the probability of exceeding it.
4. **Decision:** staffing exists for 35 alerts per shift. Estimate (without simulation) roughly how often the team is overwhelmed, then verify by simulation with 100,000 seeded shifts.
5. Write the two-sentence recommendation you would post in the ops channel.

```python
import numpy as np
rng = np.random.default_rng(42)
shifts = rng.poisson(32.0, size=100_000)
print((shifts > 35).mean())          # empirical overwhelm rate
print(np.quantile(shifts, 0.95))     # empirical 95th percentile
```

## Debugging challenge: the 44-alert mystery

A dashboard claims mean alerts per shift is 44, but the raw feed says 4 per hour. A teammate's aggregation code:

```python
def shift_total(hourly_counts):
    return sum(hourly_counts)          # 8 hours -> sum of 8 Po(4) draws... or is it?

shift = [4, 4, 4, 4, 4, 4, 4, 4]
print(shift_total(shift))              # 32 - fine on paper...
```

then later:

```python
total = 0
for hour in range(24):
    total += 4          # the rate, not a draw!
    total += 4          # ...and the same rate again for "pages"
print(total / 24 * 8)   # 64?! - but the dashboard says 44
```

Diagnose in writing: which loop adds a *rate* as if it were a *draw*, which line double-counts (an alert and its escalation page are the same event), and what the correct 8-hour mean should be. One sentence each — this is diagnosis practice, not essay practice.

## Worksheet: the staffing model card

| Field | Value |
|---|---|
| Interval and rate (with units) | |
| Shift distribution and parameters | |
| Mean / sd per shift | |
| Chosen capacity (alerts) | |
| P(overwhelm) at chosen capacity | |
| 95th percentile capacity | |
| Risk statement for the ops channel | |

## Checklist

- [ ] Drills match `distkit` to four decimals
- [ ] Shift distribution stated with mean and sd
- [ ] Overwhelm probability computed analytically and by simulation
- [ ] Double-counting bug diagnosed line by line

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| PMF/CDF/tail computations | | | | |
| Percentile-based staffing reasoning | | | | |
| Can explain rates vs draws vs double-counts | | | | |

> [!TIP]
> The Galton board lab on the learning website is the perfect five-minute break here: drop a few hundred balls, watch the bins build Binomial(11, ½), and see the Poisson story of Part 2 in 3-D.
