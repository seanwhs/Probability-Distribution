> Status: Completed [Parts 0–1] | Active: [Part 2] | Next: [Part 3]

# Part 2 — The Poisson Distribution

This part implements the full `Poisson` class — log-space PMF, summed CDF, closed-form moments, seeded sampling — and pins every claim with tests against scipy. It is the template for every distribution you will ever add to a library.

## Step 1 — The PMF, safely

**The Target.** `Poisson(lambda_).pmf(y)` returning `P(Y = y)` exactly, for every sane input including λ = 800.

**The Concept.** The PMF is `e^(−λ)·λ^y / y!`. Evaluated literally, it breaks twice: `λ^y` overflows for large y (Python raises `OverflowError` once a float power leaves double range), and the product of a tiny and a huge factor loses precision long before that. The fix is log space — compute the *logarithm* of the probability, where products become sums and every intermediate stays in double-precision range, then exponentiate once at the end. The tool is `math.lgamma(y + 1)`, the log-gamma function, which for integer arguments equals `log(y!)` exactly. Analogy: instead of counting a stadium's crowd person by person, you add each person's log — the total never overflows, and one exponentiation at the end tells you the size.

**The Implementation.** Append to `distkit/src/distkit/dist.py`:

```python
@dataclass(frozen=True)
class Poisson(DiscreteDistribution):
    """Poisson: counts of independent events per interval, Y ~ Po(lambda)."""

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
```

The closed-form moments are the two lines the whole book derives by hand — `mean = λ`, `variance = λ` (equidispersion). Implementing them as trivial returns is deliberate: the *derivation* lives in the book and the *pinned claim* lives in the tests; the code stays boring, and boring is auditable.

**The Verification.**

```bash
python - <<'EOF'
import math
from distkit.dist import Poisson

p = Poisson(4.0)
print(round(p.pmf(0), 4), round(p.pmf(4), 4))       # 0.0183 0.1954
print(round(sum(p.pmf(y) for y in range(200)), 9))   # 1.0
big = Poisson(800.0)
print(math.isfinite(big.pmf(800)), big.pmf(800) > 0) # True True
EOF
```

*Expected:* the worked-example probabilities from the book, a total of 1.0 to nine decimals, and a finite positive mass at λ = 800. *Troubleshooting:* `inf` or `nan` at λ = 800 means someone re-introduced the naive formula — that is the exact regression `test_pmf_stable_for_large_lambda` exists to catch.

## Step 2 — The CDF inheritance test

**The Target.** Confirm the base-class CDF (summing the PMF) behaves: monotone, correct tails.

**The Concept.** The CDF `F(y) = P(Y ≤ y)` is a staircase — each PMF bar adds one step. Because the PMF is a probability distribution, the sum always converges; for λ up to a few hundred, summing to `y = 500` costs microseconds. When λ is huge, switch tools (the Normal approximation from the book's Part 4) — the honest boundary is documented, not hidden.

**The Implementation.** Nothing to write — that is the point. The inheritance is exercised by the tests in Step 3.

**The Verification.**

```bash
python - <<'EOF'
from distkit.dist import Poisson
p = Poisson(4.0)
values = [p.cdf(y) for y in range(30)]
print(all(b >= a for a, b in zip(values, values[1:])))   # True (monotone)
print(round(1 - p.cdf(8), 4))                             # 0.0214
EOF
```

*Expected:* `True` and `0.0214` — the book's "wild hour" probability.

## Step 3 — Pin everything with tests

**The Target.** A test module where every closed-form claim fails loudly if broken: moments, normalisation, scipy cross-checks, validation, reproducibility, edge cases.

**The Concept.** A numerical test suite is a *proof on a leash*: you cannot test every λ, but you can pin a sweep of values, an identity (sums to 1), a boundary (y = 0), an adversarial input (λ = 0), and an independent implementation (scipy) — enough that any regression has nowhere to hide. `pytest.approx` handles float comparisons; `pytest.raises` asserts the failure mode; `parametrize` turns one test into a family.

**The Implementation.** `distkit/tests/test_poisson.py`:

```python
import math

import numpy as np
import pytest

from distkit.dist import Poisson
from distkit.sampler import DEFAULT_SEED, sample

from scipy import stats as sps  # dev-only referee


class TestPoissonMoments:
    """E[Y] = lambda and Var[Y] = lambda (equidispersion)."""

    @pytest.mark.parametrize("lam", [0.5, 1, 2.7, 4, 10, 50])
    def test_mean_equals_lambda(self, lam):
        assert Poisson(lam).mean() == pytest.approx(lam)

    @pytest.mark.parametrize("lam", [0.5, 1, 2.7, 4, 10, 50])
    def test_variance_equals_lambda(self, lam):
        assert Poisson(lam).variance() == pytest.approx(lam)


class TestPoissonPMF:
    def test_pmf_sums_to_one(self):
        total = sum(Poisson(4.0).pmf(y) for y in range(0, 200))
        assert total == pytest.approx(1.0, abs=1e-9)

    @pytest.mark.parametrize("lam", [0.3, 4.0, 25.0])
    def test_pmf_matches_scipy(self, lam):
        p = Poisson(lam)
        for y in range(0, 40):
            assert p.pmf(y) == pytest.approx(sps.poisson.pmf(y, lam), rel=1e-9, abs=1e-15)

    def test_pmf_stable_for_large_lambda(self):
        big = Poisson(800.0)
        assert math.isfinite(big.pmf(800)) and big.pmf(800) > 0


class TestPoissonValidation:
    @pytest.mark.parametrize("bad", [0.0, -1.0, -0.001])
    def test_rejects_non_positive_lambda(self, bad):
        with pytest.raises(ValueError, match="lambda_"):
            Poisson(bad)


class TestPoissonSampling:
    def test_seed_reproducibility(self):
        a = sample(Poisson(4.0), 10_000, seed=DEFAULT_SEED)
        b = sample(Poisson(4.0), 10_000, seed=DEFAULT_SEED)
        np.testing.assert_array_equal(a, b)
```

**The Verification.**

```bash
pytest tests/test_poisson.py -v 2>&1 | tail -8
```

*Expected:* every parametrised case passes; the suite runs in well under a second. *Troubleshooting:* a scipy import error means the `dev` extra was skipped — `pip install -e ".[dev]"`; a `match="lambda_"` failure means the error message drifted from the convention agreed in Part 1 — fix the message, not the test.

> **Deep Dive & Reference — why `rel=1e-9, abs=1e-15` against scipy.** Pure `rel` tolerance fails at small probabilities (two correct computations of `pmf(0)` for λ = 0.3 may differ in the 18th decimal, which is 100% relative error of a number that tiny). The combined tolerance says: close in *relative* terms, unless the value is so small that absolute noise dominates — then `abs=1e-15` applies. This is the standard pattern for floating-point cross-checks of probability masses.

> **Deep Dive & Reference — edge cases this class accepts and rejects.** Accepted: λ = 1e-9 (a nearly-silent queue — pmf(0) ≈ 0.9999999), λ = 800 (log-space handles it), y = 0 (the quiet hour — a valid, important count). Rejected with `ValueError`: λ = 0 (a distribution with no events anywhere is not a distribution), λ < 0 (rates are not negative), `lambda_ = nan` (comparison with nan is False, so `_require` rejects it — check it: `Poisson(float("nan"))` raises). Non-integer y: `lgamma` still computes, so `pmf(2.5)` returns a number — the type hints say `int`, and Python does not enforce hints; Part 5's tests document the convention instead of paying a per-call check.

**Next:** [Part 3 — The Normal Distribution](./part-03-the-normal-distribution.md).
