"""Tests for the moments service: predictions vs measurements."""

from __future__ import annotations

import pytest

from distkit.dist import Normal, Poisson
from distkit.moments import compare, convergence_table, rel_errors_shrink, sweep
from distkit.sampler import DEFAULT_SEED


class TestCompare:
    def test_compare_returns_consistent_row(self) -> None:
        r = compare(Poisson(4.0), 100_000, seed=DEFAULT_SEED)
        assert r.n == 100_000
        assert r.analytic_mean == pytest.approx(4.0)
        assert r.analytic_variance == pytest.approx(4.0)
        assert abs(r.mean_rel_err) < 0.02
        assert abs(r.variance_rel_err) < 0.04

    def test_compare_is_reproducible(self) -> None:
        a = compare(Normal(100, 3), 50_000, seed=1)
        b = compare(Normal(100, 3), 50_000, seed=1)
        assert a.empirical_mean == b.empirical_mean
        assert a.empirical_variance == b.empirical_variance


class TestSweep:
    @pytest.mark.parametrize("dist", [Poisson(4.0), Normal(100, 3)])
    def test_errors_shrink_like_inv_sqrt_n(self, dist) -> None:
        results = sweep(dist, sizes=[1_000, 10_000, 100_000])
        assert rel_errors_shrink(results)

    def test_sweep_sizes_are_respected(self) -> None:
        results = sweep(Poisson(2.0), sizes=[500, 5_000])
        assert [r.n for r in results] == [500, 5_000]

    def test_convergence_table_has_one_row_per_size(self) -> None:
        table = convergence_table(sweep(Poisson(4.0), sizes=[1_000, 10_000]))
        lines = table.strip().splitlines()
        assert len(lines) == 3  # header + 2 rows
        assert "rel err" in lines[0]
