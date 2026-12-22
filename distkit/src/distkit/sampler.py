"""Seeded sampling service.

Every Sampler wraps a numpy Generator created from an explicit seed, so the
same seed produces the same samples on every machine -- reproducibility is a
feature, not an accident. Pass a fresh seed for genuinely new randomness.
"""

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
