"""Tests that pin the Poisson math down.

Every closed-form claim from the book is checked here; a future refactor
that breaks the math fails a named test in under a second.
"""

from __future__ import annotations

import math

import numpy as np
import pytest

from distkit.dist import Poisson
from distkit.sampler import DEFAULT_SEED, sample

try:  # scipy is a dev-only cross-check, not a runtime dependency
    from scipy import stats as sps
    HAVE_SCIPY = True
except ImportError:  # pragma: no cover
    HAVE_SCIPY = False


class TestPoissonMoments:
    """E[Y] = lambda and Var[Y] = lambda (equidispersion)."""

    @pytest.mark.parametrize("lam", [0.5, 1, 2.7, 4, 10, 50])
    def test_mean_equals_lambda(self, lam: float) -> None:
        assert Poisson(lam).mean() == pytest.approx(lam)

    @pytest.mark.parametrize("lam", [0.5, 1, 2.7, 4, 10, 50])
    def test_variance_equals_lambda(self, lam: float) -> None:
        assert Poisson(lam).variance() == pytest.approx(lam)


class TestPoissonPMF:
    def test_pmf_sums_to_one(self) -> None:
        p = Poisson(4.0)
        total = sum(p.pmf(y) for y in range(0, 200))
        assert total == pytest.approx(1.0, abs=1e-9)

    def test_negative_mass_is_zero(self) -> None:
        assert Poisson(4.0).pmf(-1) == 0.0

    def test_pmf_matches_closed_form(self) -> None:
        p = Poisson(4.0)
        expected = math.exp(-4.0) * 4.0**4 / math.factorial(4)
        assert p.pmf(4) == pytest.approx(expected, rel=1e-12)

    @pytest.mark.skipif(not HAVE_SCIPY, reason="scipy not installed")
    @pytest.mark.parametrize("lam", [0.3, 4.0, 25.0])
    def test_pmf_matches_scipy(self, lam: float) -> None:
        p = Poisson(lam)
        for y in range(0, 40):
            assert p.pmf(y) == pytest.approx(sps.poisson.pmf(y, lam), rel=1e-9, abs=1e-15)

    def test_pmf_stable_for_large_lambda(self) -> None:
        # naive e^-l * l^y / y! under/overflows here; log space must not
        big = Poisson(800.0)
        assert big.pmf(800) > 0.0
        assert math.isfinite(big.pmf(800))


class TestPoissonCDF:
    def test_cdf_is_monotone(self) -> None:
        p = Poisson(4.0)
        values = [p.cdf(y) for y in range(0, 30)]
        assert all(b >= a for a, b in zip(values, values[1:]))

    def test_worked_example_values(self) -> None:
        # Values quoted in the book, verified to book-stated precision.
        p = Poisson(4.0)
        assert p.pmf(0) == pytest.approx(0.0183, abs=5e-5)
        assert p.pmf(4) == pytest.approx(0.1954, abs=5e-4)
        assert 1 - p.cdf(8) == pytest.approx(0.0214, abs=5e-4)


class TestPoissonValidation:
    @pytest.mark.parametrize("bad", [0.0, -1.0, -0.001])
    def test_rejects_non_positive_lambda(self, bad: float) -> None:
        with pytest.raises(ValueError, match="lambda_"):
            Poisson(bad)


class TestPoissonSampling:
    def test_seed_reproducibility(self) -> None:
        a = sample(Poisson(4.0), 10_000, seed=DEFAULT_SEED)
        b = sample(Poisson(4.0), 10_000, seed=DEFAULT_SEED)
        np.testing.assert_array_equal(a, b)

    def test_empirical_moments_converge(self) -> None:
        data = sample(Poisson(4.0), 400_000, seed=7)
        assert data.mean() == pytest.approx(4.0, abs=0.03)
        assert data.var() == pytest.approx(4.0, abs=0.06)
