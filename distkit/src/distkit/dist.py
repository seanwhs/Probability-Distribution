"""Core distribution classes: pure math, no I/O.

Every distribution is a frozen dataclass -- a value, not a stateful object.
Parameters are validated at construction time; bad parameters raise
ValueError immediately instead of failing silently later.

Two abstractions organise the families:

* DiscreteDistribution -- answers "how many". Probabilities come from a
  PMF; the CDF is a staircase built by summing.
* ContinuousDistribution -- answers "how much". Probabilities come from a
  PDF integrated over intervals; the CDF is a smooth curve.
"""

from __future__ import annotations

import math
from abc import ABC, abstractmethod
from dataclasses import dataclass

import numpy as np


class DiscreteDistribution(ABC):
    """A random variable whose possible values can be listed: 0, 1, 2, ..."""

    @abstractmethod
    def pmf(self, y: int) -> float:
        """P(Y = y) -- the probability mass at y."""

    @abstractmethod
    def mean(self) -> float:
        """The closed-form expected value E[Y]."""

    @abstractmethod
    def variance(self) -> float:
        """The closed-form variance Var[Y]."""

    def cdf(self, y: int) -> float:
        """F(y) = P(Y <= y), computed by summing the PMF up to y.

        The PMF is a probability distribution, so this sum always converges.
        """
        return sum(self.pmf(k) for k in range(0, y + 1))

    @abstractmethod
    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        """Draw n reproducible samples given a seeded numpy Generator."""


class ContinuousDistribution(ABC):
    """A random variable whose possible values form an interval."""

    @abstractmethod
    def pdf(self, y: float) -> float:
        """The density f(y). Densities may exceed 1; areas may not."""

    @abstractmethod
    def mean(self) -> float:
        """The closed-form expected value E[Y]."""

    @abstractmethod
    def variance(self) -> float:
        """The closed-form variance Var[Y]."""

    @abstractmethod
    def cdf(self, y: float) -> float:
        """F(y) = P(Y <= y), the area under the PDF up to y."""

    @abstractmethod
    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        """Draw n reproducible samples given a seeded numpy Generator."""


def _require(name: str, value: float, minimum: float, exclusive: bool = True) -> None:
    """Shared validation: raise a clear ValueError at construction time."""
    ok = value > minimum if exclusive else value >= minimum
    if not ok:
        op = ">" if exclusive else ">="
        raise ValueError(f"{name} ({value!r}) must be {op} {minimum}")


@dataclass(frozen=True)
class Bernoulli(DiscreteDistribution):
    """One yes/no trial: 1 with probability p, 0 with probability 1 - p."""

    p: float

    def __post_init__(self) -> None:
        _require("p", self.p, 0.0, exclusive=False)
        if self.p > 1.0:
            raise ValueError(f"p ({self.p!r}) must be <= 1")

    def pmf(self, y: int) -> float:
        if y not in (0, 1):
            return 0.0
        return self.p if y == 1 else 1.0 - self.p

    def mean(self) -> float:
        return self.p

    def variance(self) -> float:
        return self.p * (1.0 - self.p)

    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        return rng.random(n).round().astype(int)


@dataclass(frozen=True)
class Poisson(DiscreteDistribution):
    """Poisson: counts of independent events per fixed interval, Y ~ Po(lambda).

    The famous equidispersion fact, proved in the book and pinned by tests:
    E[Y] = lambda and Var[Y] = lambda.
    """

    lambda_: float  # trailing underscore: 'lambda' is a Python keyword

    def __post_init__(self) -> None:
        _require("lambda_", self.lambda_, 0.0)

    def pmf(self, y: int) -> float:
        if y < 0:
            return 0.0
        # Work in log space: e^-l * l^y / y! overflows or underflows if
        # evaluated naively for large y or large lambda. lgamma keeps every
        # intermediate value in a safe floating-point range.
        log_p = y * math.log(self.lambda_) - self.lambda_ - math.lgamma(y + 1)
        return math.exp(log_p)

    def mean(self) -> float:
        return self.lambda_

    def variance(self) -> float:
        return self.lambda_

    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        return rng.poisson(self.lambda_, size=n)


@dataclass(frozen=True)
class Normal(ContinuousDistribution):
    """Normal: Y ~ N(mu, sigma^2). The constructor takes sigma, NOT sigma^2
    -- the same convention numpy and scipy use, and the single most common
    source of silent off-by-a-factor-of-sigma bugs in practice.
    """

    mu: float
    sigma: float

    def __post_init__(self) -> None:
        _require("sigma", self.sigma, 0.0)

    def pdf(self, y: float) -> float:
        coef = 1.0 / (self.sigma * math.sqrt(2.0 * math.pi))
        z = (y - self.mu) / self.sigma
        return coef * math.exp(-0.5 * z * z)

    def cdf(self, y: float) -> float:
        # P(Y <= y) = (1 + erf((y - mu) / (sigma * sqrt(2)))) / 2.
        # math.erf is the standard-library error function: no scipy needed.
        z = (y - self.mu) / (self.sigma * math.sqrt(2.0))
        return 0.5 * (1.0 + math.erf(z))

    def mean(self) -> float:
        return self.mu

    def variance(self) -> float:
        return self.sigma * self.sigma

    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        return rng.normal(self.mu, self.sigma, size=n)
