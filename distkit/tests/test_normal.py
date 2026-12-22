"""Tests that pin the Normal math down."""

from __future__ import annotations

import math
import statistics

import numpy as np
import pytest

from distkit.dist import Normal
from distkit.sampler import DEFAULT_SEED, sample

try:
    from scipy import integrate
    HAVE_SCIPY = True
except ImportError:  # pragma: no cover
    HAVE_SCIPY = False


class TestNormalMoments:
    @pytest.mark.parametrize("mu,sigma", [(0, 1), (100, 3), (-5, 0.5), (12, 30)])
    def test_mean_equals_mu(self, mu: float, sigma: float) -> None:
        assert Normal(mu, sigma).mean() == pytest.approx(mu)

    @pytest.mark.parametrize("mu,sigma", [(0, 1), (100, 3), (-5, 0.5), (12, 30)])
    def test_variance_equals_sigma_squared(self, mu: float, sigma: float) -> None:
        assert Normal(mu, sigma).variance() == pytest.approx(sigma**2)


class TestNormalPDF:
    def test_pdf_at_mean(self) -> None:
        expected = 1.0 / (3.0 * math.sqrt(2.0 * math.pi))
        assert Normal(100, 3).pdf(100) == pytest.approx(expected, rel=1e-12)

    def test_pdf_is_symmetric(self) -> None:
        nd = Normal(100, 3)
        assert nd.pdf(97) == pytest.approx(nd.pdf(103), rel=1e-12)

    @pytest.mark.skipif(not HAVE_SCIPY, reason="scipy not installed")
    def test_pdf_integrates_to_one(self) -> None:
        # Integrate over a finite +-12 sigma window: the mass is concentrated
        # near mu, and quad over (-inf, inf) samples points so close to zero
        # PDF values that it can miss the entire bell (area ~ 1e-11).
        nd = Normal(100, 3)
        area, _err = integrate.quad(nd.pdf, 100 - 12 * 3, 100 + 12 * 3)
        assert area == pytest.approx(1.0, abs=1e-9)

    def test_pdf_matches_stdlib_normaldist(self) -> None:
        nd = Normal(100, 3)
        reference = statistics.NormalDist(100, 3)
        for y in (90.0, 97.5, 100.0, 104.0, 112.0):
            assert nd.pdf(y) == pytest.approx(reference.pdf(y), rel=1e-12)


class TestNormalCDF:
    def test_cdf_at_mean_is_half(self) -> None:
        assert Normal(100, 3).cdf(100) == pytest.approx(0.5)

    def test_cdf_matches_stdlib_normaldist(self) -> None:
        nd = Normal(100, 3)
        reference = statistics.NormalDist(100, 3)
        for y in (91.0, 97.0, 100.0, 106.0, 109.0):
            assert nd.cdf(y) == pytest.approx(reference.cdf(y), abs=1e-9)

    def test_68_rule(self) -> None:
        d = Normal(100, 3)
        within_one = d.cdf(103) - d.cdf(97)
        assert within_one == pytest.approx(0.6827, abs=0.001)

    def test_95_rule(self) -> None:
        d = Normal(100, 3)
        within_two = d.cdf(106) - d.cdf(94)
        assert within_two == pytest.approx(0.9545, abs=0.001)

    def test_997_rule(self) -> None:
        d = Normal(100, 3)
        within_three = d.cdf(109) - d.cdf(91)
        assert within_three == pytest.approx(0.9973, abs=0.001)

    def test_rice_factory_example(self) -> None:
        # The book's worked example: P(Y < 95) for Y ~ N(100, 9).
        nd = Normal(100, 3)
        assert nd.cdf(95) == pytest.approx(0.0478, abs=5e-4)


class TestNormalValidation:
    def test_rejects_zero_sigma(self) -> None:
        with pytest.raises(ValueError, match="sigma"):
            Normal(0.0, 0.0)

    def test_rejects_negative_sigma(self) -> None:
        with pytest.raises(ValueError, match="sigma"):
            Normal(0.0, -1.5)


class TestNormalSampling:
    def test_seed_reproducibility(self) -> None:
        a = sample(Normal(100, 3), 5_000, seed=DEFAULT_SEED)
        b = sample(Normal(100, 3), 5_000, seed=DEFAULT_SEED)
        np.testing.assert_array_equal(a, b)

    def test_empirical_moments_converge(self) -> None:
        data = sample(Normal(100, 3), 400_000, seed=7)
        assert data.mean() == pytest.approx(100.0, abs=0.02)
        assert data.var() == pytest.approx(9.0, abs=0.06)
