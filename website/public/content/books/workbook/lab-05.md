# Lab 5 — The Normal Lab: Rice Bags & Error Bars

## Goals

1. Apply z-scores and the 68–95–99.7 rule to a compliance question.
2. Read a QQ plot and reject a Normal model when the data says no.
3. Size a study: compute the n that earns an error bar.

## Warm-up drills (`Y ~ N(100, 9)` — σ = 3)

1. Convert to z-scores: y = 95, y = 97, y = 106.
2. `P(Y < 95)` via `Normal(100, 3).cdf(95)` and via a z-table. Which compliance number is this on a "minimum 95 g" label?
3. Verify 68/95/99.7 empirically on one seeded sample of 100,000 bags:

```python
import numpy as np
from distkit import Normal, sample
bags = sample(Normal(100, 3), 100_000, seed=42)
for k in (1, 2, 3):
    inside = ((bags > 100 - 3*k) & (bags < 100 + 3*k)).mean()
    print(k, round(inside, 4))
```

4. `P(Y > 106)` — the overweight rate. Why is it *not* `1 − 0.9545`? (Careful.)

## Core exercise A: read the QQ plot like an auditor

![QQ plots: a Normal-looking latency sample vs a right-skewed one](ASSETS:qq-plot-demo.png)

Generate the two latency samples and plot them (`scipy.stats.probplot` or the figure above as reference):

```python
import numpy as np
from scipy import stats
rng = np.random.default_rng(11)
normal_sample = rng.normal(0, 1, 400)
skewed_sample = rng.lognormal(0, 1, 400)
stats.probplot(normal_sample, dist="norm", plot=None)
```

For each sample record: does the scatter hug the line? where does it bend? which end (small or large quantiles) bends harder for the skewed sample? Then write the one-line model verdict for each.

## Core exercise B: size the study

An AI evaluation reports 172 correct of 200 questions (`p̂ = 0.86`).

1. Compute the standard error by hand: `√(p̂(1−p̂)/n)`.
2. Build the 95% interval (`±1.96·SE`) — two decimals on each end.
3. The team wants a ±5-point interval. Compute the required n at p = 0.86, then the worst-case n using p = 0.5. Round both up.
4. One-sentence verdict: is "86% accurate" defensible at n = 200, and what does n = 385 buy?

## Debugging challenge: the silent sigma

A service-level dashboard computes `P(latency > 190 ms)` for a `Normal(mu=180, sigma2=9)` — where the author passed the *variance* 9 because the notation `N(μ, σ²)` says so, but the library wanted σ. Compute the true tail with `1 - Normal(180, 3).cdf(190)` and the buggy tail with `1 - Normal(180, 9).cdf(190)`, record both numbers (they differ by more than two orders of magnitude), and write the two-line fix (constructor + comment) that makes the bug impossible.

## Worksheet: the error-bar memo

| Field | Value |
|---|---|
| Estimate p̂ | |
| n | |
| Standard error | |
| 95% interval | |
| n needed for ±5 points (at p̂) | |
| n needed for ±5 points (worst case) | |
| Claim the data actually supports | |

## Checklist

- [ ] z-scores and three tail/interval values computed
- [ ] Empirical 68/95/99.7 matches theory to ~±0.005
- [ ] QQ verdicts written for both samples
- [ ] Sigma-vs-sigma² bug demonstrated with both tail numbers

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| z-score fluency | | | | |
| QQ plot reading | | | | |
| Study sizing arithmetic | | | | |
