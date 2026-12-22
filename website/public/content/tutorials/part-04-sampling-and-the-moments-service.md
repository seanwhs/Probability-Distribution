> Status: Completed [Parts 0–3] | Active: [Part 4] | Next: [Part 5]

# Part 4 — Sampling & the Moments Service

The classes are done; now they get *audited*. This part builds the two services that make `distkit` more than a formula sheet: a seeded sampler where reproducibility is policy, and a moments service that measures how close a million simulations land to the closed forms — then prints the table the whole book stands on.

## Step 1 — Seeded sampling

**The Target.** One function, `sample(dist, n, seed)`, that returns identical arrays on every machine for the same seed — and refuses nonsense input.

**The Concept.** A seeded PRNG is a long staircase of numbers; the seed names *where on the staircase* you start. Same seed, same walk, same numbers — that is reproducibility as a feature rather than a lucky accident. The design rule is **one rng per experiment**: the caller creates (or we create from the seed) and the same generator flows through the whole experiment. Sharing one module-level generator makes results depend on call *order* — the classic "tests pass alone, fail together" bug this series deliberately avoids. Analogy: a seed is a bookmark; sharing one bookmark between two readers garbles both books.

**The Implementation.** `distkit/src/distkit/sampler.py`:

```python
"""Seeded sampling service: reproducibility is policy, not accident."""

from __future__ import annotations

import logging

import numpy as np

from distkit.dist import ContinuousDistribution, DiscreteDistribution

DEFAULT_SEED = 42

logger = logging.getLogger("distkit.sampler")


def make_rng(seed: int = DEFAULT_SEED) -> np.random.Generator:
    """Create a numpy Generator from a seed. One rng per experiment."""
    logger.debug("creating rng with seed=%d", seed)
    return np.random.default_rng(seed=seed)


def sample(
    dist: DiscreteDistribution | ContinuousDistribution,
    n: int,
    seed: int = DEFAULT_SEED,
) -> np.ndarray:
    """Draw n samples from a distribution with an explicit, logged seed."""
    if n <= 0:
        raise ValueError(f"n ({n!r}) must be > 0")
    rng = make_rng(seed)
    return dist.sample(n, rng)
```

Type safety notes: the union annotation (`DiscreteDistribution | ContinuousDistribution`) is honest — both families are welcome — and `n <= 0` is rejected *before* any generator work. The debug log records the seed but no data; logs never carry datasets.

**The Verification.**

```bash
python - <<'EOF'
from distkit import Poisson, sample
a = sample(Poisson(4.0), 5, seed=7)
b = sample(Poisson(4.0), 5, seed=7)
print((a == b).all())            # True
try:
    sample(Poisson(4.0), 0)
except ValueError as e:
    print("rejected:", e)
EOF
```

*Expected:* `True` and a readable rejection. *Troubleshooting:* arrays that differ across runs mean numpy's seeding is being skipped — check that `default_rng(seed)` is actually constructed per call.

## Step 2 — The moments service

**The Target.** `compare(dist, n, seed)` producing one auditable row — analytic vs empirical mean and variance with relative errors — and `sweep(dist, sizes)` running it across a ladder.

**The Concept.** The closed forms are **predictions**; sample moments are **measurements**. The service is the auditor that walks in with both columns and reports the gap. One frozen dataclass (`MomentsResult`) carries the row so the CLI, tests, and report generator all format the same object — one formatting bug to fix, not four. The sweep gives each rung a *fresh* generator seeded `seed + n`: independent rungs, reproducible ladder, no shared-bookmark bugs.

**The Implementation.** `distkit/src/distkit/moments.py` (core):

```python
@dataclass(frozen=True)
class MomentsResult:
    """One row of the analytic-vs-empirical comparison table."""

    name: str
    n: int
    analytic_mean: float
    empirical_mean: float
    analytic_variance: float
    empirical_variance: float

    @property
    def mean_rel_err(self) -> float:
        return abs(self.empirical_mean - self.analytic_mean) / abs(self.analytic_mean)

    @property
    def variance_rel_err(self) -> float:
        denom = abs(self.analytic_variance)
        return 0.0 if denom == 0.0 else abs(
            self.empirical_variance - self.analytic_variance) / denom


def compare(dist, n: int, seed: int = DEFAULT_SEED) -> MomentsResult:
    """Sample n values and measure how close the empirical moments land."""
    data = sample(dist, n, seed=seed)
    return MomentsResult(
        name=repr(dist), n=n,
        analytic_mean=dist.mean(), empirical_mean=float(data.mean()),
        analytic_variance=dist.variance(), empirical_variance=float(data.var(ddof=0)),
    )


def sweep(dist, sizes=None, seed: int = DEFAULT_SEED) -> list[MomentsResult]:
    """Compare analytic and empirical moments across a ladder of sizes."""
    if sizes is None:
        sizes = [100, 1_000, 10_000, 100_000, 1_000_000]
    return [compare(dist, n, seed=seed + n) for n in sizes]
```

The guard in `variance_rel_err` is a real edge case: a `Bernoulli(1.0)` has analytic variance 0, and dividing by zero there would crash the whole table for a legal input.

**The Verification.**

```bash
python - <<'EOF'
from distkit import Normal, sweep
for r in sweep(Normal(100, 3), sizes=[1_000, 100_000]):
    print(f"n={r.n:>9,} mean {r.empirical_mean:.4f} rel {r.mean_rel_err:.2e} "
          f"var {r.empirical_variance:.4f} rel {r.variance_rel_err:.2e}")
EOF
```

*Expected:* errors in the 1e-2 range at n = 1,000 shrinking to 1e-4/1e-5 territory at n = 100,000 — the `1/√n` drumbeat.

## Step 3 — The demo: watch the math come true

**The Target.** The exact convergence table quoted in the book, reproducible from one command.

**The Concept.** The Law of Large Numbers says sample moments converge to true moments; the rate is `1/√n`. A table at one n shows the fact; a *ladder* shows the law. The demo runs both headline distributions at a million samples with seed 42 — fixed forever, so this tutorial's table, the book's table, and your terminal agree digit for digit.

**The Implementation.** Nothing new to write — `cmd_demo` in `cli.py` (Part 6) simply formats the sweep. Here is the command and its genuine output:

```bash
python -m distkit demo
```

```text
distkit demo -- 1,000,000 samples per distribution, seed 42
distribution                  n     emp mean    rel err      emp var    rel err
Poisson(lambda_=4.0)  1,000,000       3.9989   2.72e-04       3.9998   4.10e-05
Normal(mu=100.0, sigma=3.0)  1,000,000      99.9973   2.70e-05       9.0061   6.82e-04
```

Read it like an auditor: both empirical means and variances sit within a rounding whisper of `λ = 4` and `σ² = 9`. The math came true.

**The Verification.** Run it twice; byte-identical output is the pass condition (the seed is doing its job). *Troubleshooting:* different numbers mean a different numpy — the Generator algorithm is stable across modern versions, but record your `numpy.__version__` in notes if you chase this.

> **Deep Dive & Reference — `ddof=0` vs `ddof=1`.** `data.var()` defaults to the *population* formula (divide by n, `ddof=0`), which is the estimand our closed forms state. The *sample* variance with `ddof=1` divides by n − 1 to stay unbiased when the mean itself was estimated from the same data. At n = 1,000,000 the two differ by 0.0001% — but at n = 10 they differ by 11%, and an audit that mixes conventions *silently* manufactures discrepancies. The service fixes `ddof=0` in one place; tests pin it; done.

> **Deep Dive & Reference — how big should n be?** Relative error of a sample mean scales like `σ/(μ√n)`. For `Poisson(4)`: `1/(4·√n)`. Chasing `1e-4` needs n ≈ 6.25M — a second of compute. Chasing `1e-6` needs n ≈ 62.5 billion — not a second, a cluster. Deciding *how much verification is enough* is itself a probability calculation; the sweep exists so you can watch the rate instead of memorising it.

**Next:** [Part 5 — Testing Deep Dive](./part-05-testing-deep-dive.md).
