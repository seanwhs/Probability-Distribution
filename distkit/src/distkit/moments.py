"""Moments service: the verification story.

For each distribution the closed-form E[Y] and Var[Y] are *predictions*.
Empirical moments computed from a large sample are *measurements*. If the
math is right, the measurements converge to the predictions as n grows --
at roughly the 1/sqrt(n) rate the Law of Large Numbers predicts.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from distkit.dist import ContinuousDistribution, DiscreteDistribution
from distkit.sampler import DEFAULT_SEED, sample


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
        if denom == 0.0:
            return 0.0
        return abs(self.empirical_variance - self.analytic_variance) / denom

    def as_row(self) -> str:
        return (
            f"{self.name:<16} n={self.n:>9,}  "
            f"mean {self.empirical_mean:>12.4f} (analytic {self.analytic_mean:>10.4f}, "
            f"rel err {self.mean_rel_err:+.2e})  "
            f"var {self.empirical_variance:>12.4f} (analytic {self.analytic_variance:>10.4f}, "
            f"rel err {self.variance_rel_err:+.2e})"
        )


def compare(
    dist: DiscreteDistribution | ContinuousDistribution,
    n: int,
    seed: int = DEFAULT_SEED,
) -> MomentsResult:
    """Sample n values and measure how close the empirical moments land."""
    data = sample(dist, n, seed=seed)
    return MomentsResult(
        name=repr(dist),
        n=n,
        analytic_mean=dist.mean(),
        empirical_mean=float(data.mean()),
        analytic_variance=dist.variance(),
        empirical_variance=float(data.var(ddof=0)),
    )


def sweep(
    dist: DiscreteDistribution | ContinuousDistribution,
    sizes: list[int] | None = None,
    seed: int = DEFAULT_SEED,
) -> list[MomentsResult]:
    """Compare analytic and empirical moments across a ladder of sizes.

    Each size gets its own fresh, seeded rng (seed + size) so the ladder is
    reproducible and the sizes are independent -- one large draw does not
    secretly reuse the previous draw's randomness.
    """
    if sizes is None:
        sizes = [100, 1_000, 10_000, 100_000, 1_000_000]
    return [compare(dist, n, seed=seed + n) for n in sizes]


def convergence_table(results: list[MomentsResult]) -> str:
    """Format a sweep as an aligned text table for logs and reports."""
    header = (
        f"{'distribution':<20} {'n':>10} {'emp mean':>12} {'rel err':>10} "
        f"{'emp var':>12} {'rel err':>10}"
    )
    rows = [
        (
            f"{r.name:<20} {r.n:>10,} {r.empirical_mean:>12.4f} "
            f"{r.mean_rel_err:>10.2e} {r.empirical_variance:>12.4f} "
            f"{r.variance_rel_err:>10.2e}"
        )
        for r in results
    ]
    return "\n".join([header, *rows])


def rel_errors_shrink(results: list[MomentsResult], tol: float = 2.0) -> bool:
    """Sanity check used by tests and the CLI: errors decrease ~ 1/sqrt(n).

    Monte Carlo noise means the decrease is not perfectly monotone, so we
    only require that the first-half error is within `tol` x the last-half
    error for both mean and variance.
    """
    if len(results) < 2:
        return True
    first, last = results[0], results[-1]
    ratio_mean = first.mean_rel_err / max(last.mean_rel_err, 1e-15)
    ratio_var = first.variance_rel_err / max(last.variance_rel_err, 1e-15)
    sqrt_gain = np.sqrt(last.n / first.n)
    return ratio_mean > sqrt_gain / tol and ratio_var > sqrt_gain / tol


_ = np  # numpy re-exported for downstream plotting helpers
