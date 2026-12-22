"""distkit -- a small, production-minded toolkit for the Poisson and Normal
distributions.

The mathematical objects (random variables, PMFs, PDFs, expected values,
variances) are made concrete, runnable, and testable. The closed-form
results derived in the book -- E[Y] = lambda and Var[Y] = lambda for the
Poisson, E[Y] = mu and Var[Y] = sigma^2 for the Normal -- are pinned by
tests and cross-checked against large samples by the moments service.
"""

from distkit.dist import Bernoulli, DiscreteDistribution, ContinuousDistribution, Normal, Poisson
from distkit.moments import MomentsResult, compare, sweep
from distkit.sampler import DEFAULT_SEED, make_rng, sample

__version__ = "1.0.0"

__all__ = [
    "Bernoulli",
    "DEFAULT_SEED",
    "ContinuousDistribution",
    "DiscreteDistribution",
    "MomentsResult",
    "Normal",
    "Poisson",
    "compare",
    "make_rng",
    "sample",
    "sweep",
    "__version__",
]
