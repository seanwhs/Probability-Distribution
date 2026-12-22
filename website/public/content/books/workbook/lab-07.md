# Lab 7 — Simulation & the Central Limit Theorem

## Goals

1. Watch the CLT convert a skewed population into Normal means.
2. Verify the shrinking spread `σ/√n` at three sample sizes.
3. Practise seed hygiene: reproducible runs, no shared-state surprises.

## Warm-up: one population, three ladders

![CLT in action: a skewed population, and its sample means at n=2 and n=30](ASSETS:clt-demo.png)

Draw from `Exponential(mean 1)` (heavily skewed) and record the mean's behaviour:

```python
import numpy as np
rng = np.random.default_rng(2026)
for n in (2, 10, 30):
    means = rng.exponential(1.0, size=(20_000, n)).mean(axis=1)
    print(n, round(means.mean(), 4), round(means.std(), 4))
```

Theory says the mean of means is 1 and the spread is `1/√n`. Fill the worksheet, plotting the n = 30 histogram against its Normal overlay (mean 1, sd `1/√30`).

## Core exercise: a percentile-based SLO

For the same population, compute how often the mean of 30 draws exceeds 1.2:

1. By CLT: z = `(1.2 − 1)/(1/√30)`, then `1 − Φ(z)` via `Normal(0, 1).cdf`.
2. Empirically: fraction of the 20,000 simulated means above 1.2.
3. Compare the two to three decimals and state whether CLT is adequate here at n = 30.

Then repeat the pair of computations at n = 5. Record both z-based and empirical values — the gap at n = 5 is the honest boundary of the theorem, and writing it down is the point.

## Debugging challenge: the shared generator

A teammate builds "reproducibility" by creating one rng at import time:

```python
# helpers.py
rng = np.random.default_rng(42)      # module-level, shared by everything

def simulate_a():
    return rng.poisson(4, size=1000).mean()

def simulate_b():
    return rng.normal(100, 3, size=1000).mean()
```

Tests pass individually but fail when run together, and the "seed" seems to leak between experiments. Diagnose: why does a module-level generator make results order-dependent? Give the two-part fix (one rng per experiment, seed passed explicitly) and rewrite `simulate_a`/`simulate_b` with a `seed` parameter defaulting to 42 so each function is reproducible in isolation *and* in combination.

## Worksheet: the CLT ladder

| n | theory mean | empirical mean | theory sd (1/√n) | empirical sd | P(mean > 1.2) by CLT | empirical |
|---|---|---|---|---|---|---|
| 2 | | | | | | |
| 10 | | | | | | |
| 30 | | | | | | |

## Checklist

- [ ] Ladder run, histogram at n = 30 overlaid with the Normal
- [ ] Both SLO computations agree to ~±0.005 at n = 30
- [ ] n = 5 boundary value recorded with a comment
- [ ] Shared-generator bug fixed with per-call seeds

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| CLT mechanics (centre stays, spread shrinks) | | | | |
| Knows when the Normal approximation is inadequate | | | | |
| Seed hygiene as a habit | | | | |
