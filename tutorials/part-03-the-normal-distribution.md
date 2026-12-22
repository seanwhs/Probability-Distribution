> Status: Completed [Parts 0–2] | Active: [Part 3] | Next: [Part 4]

# Part 3 — The Normal Distribution

This part implements the `Normal` class: PDF from the closed form, CDF via the standard library's error function, closed-form moments, and seeded sampling — then pins the 68–95–99.7 fingerprint and the book's rice-factory numbers with tests.

## Step 1 — The PDF and the sigma contract

**The Target.** `Normal(mu, sigma).pdf(y)` matching the analytic density to machine precision, with a constructor that makes the σ-vs-σ² bug impossible.

**The Concept.** The density is `1/(σ√(2π)) · exp(−(y−μ)²/2σ²)`. Two craft decisions live here. First, compute the exponent via the z-score `(y−μ)/σ` and square *that* — it keeps the arithmetic scale-free and reads exactly like the book's derivation. Second, the constructor takes **σ, not σ²** — matching `numpy.random.normal` and `scipy.stats.norm` — because the notation `N(μ, σ²)` versus code `sigma=` mismatch is the single most common silent bug in applied statistics. A parameter named `sigma2` invites a `9` where a `3` belongs; a parameter named `sigma` cannot.

**The Implementation.** Append to `distkit/src/distkit/dist.py`:

```python
@dataclass(frozen=True)
class Normal(ContinuousDistribution):
    """Normal: Y ~ N(mu, sigma^2). Takes sigma, NOT sigma^2 -- matching numpy."""

    mu: float
    sigma: float

    def __post_init__(self) -> None:
        _require("sigma", self.sigma, 0.0)

    def pdf(self, y: float) -> float:
        coef = 1.0 / (self.sigma * math.sqrt(2.0 * math.pi))
        z = (y - self.mu) / self.sigma
        return coef * math.exp(-0.5 * z * z)

    def mean(self) -> float:
        return self.mu

    def variance(self) -> float:
        return self.sigma * self.sigma

    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray:
        return rng.normal(self.mu, self.sigma, size=n)
```

The moments are one-liners because Part 4 of the book derived them — `E[Y] = μ` by symmetry, `Var[Y] = σ²` by integration by parts. The code stores facts; the tests enforce them.

**The Verification.**

```bash
python - <<'EOF'
import math
from distkit.dist import Normal
nd = Normal(100, 3)
print(round(nd.pdf(100), 6))            # 0.132981  (1/(3*sqrt(2*pi)))
print(nd.pdf(97) == nd.pdf(103))        # True      (symmetry)
print(nd.mean(), nd.variance())          # 100.0 9.0
EOF
```

*Expected:* the peak density `0.5/√(2π)·(1/3)` ≈ 0.132981, symmetric tails, and variance exactly 9. *Troubleshooting:* a `pdf` of 0.3989 means σ = 1 slipped in from an unfilled default — check the constructor call.

## Step 2 — The CDF through `erf`

**The Target.** `Normal(mu, sigma).cdf(y)` = the analytic area up to y, no scipy, no numeric integration.

**The Concept.** Every Normal probability is the area under the bell, and the bell has no elementary antiderivative. But mathematics standardised the answer: the **error function** `erf(x) = (2/√π)∫₀ˣ e^(−t²) dt` is in Python's standard library (`math.erf`), and the CDF is the affine re-dress of it:

$$F(y) = \frac{1}{2}\left(1 + \mathrm{erf}\!\left(\frac{y - \mu}{\sigma\sqrt{2}}\right)\right)$$

One line, exact to double precision, zero dependencies. The derivation of that identity is the substitution `t = (y' − μ)/(σ√2)` from the book — the code simply keeps the result.

**The Implementation.** Add the method to the `Normal` class:

```python
    def cdf(self, y: float) -> float:
        # P(Y <= y) = (1 + erf((y - mu) / (sigma * sqrt(2)))) / 2.
        # math.erf is the standard-library error function: no scipy needed.
        z = (y - self.mu) / (self.sigma * math.sqrt(2.0))
        return 0.5 * (1.0 + math.erf(z))
```

**The Verification.**

```bash
python - <<'EOF'
from distkit.dist import Normal
import statistics
nd = Normal(100, 3)
ref = statistics.NormalDist(100, 3)          # stdlib referee
print(all(abs(nd.cdf(y) - ref.cdf(y)) < 1e-9 for y in (91, 97, 100, 106, 109)))
print(round(nd.cdf(95), 4))                  # 0.0478  rice factory
EOF
```

*Expected:* `True` and `0.0478`. *Troubleshooting:* if the cdf at 100 is not 0.5, the √2 is missing from the erf argument — the classic off-by-√2 drift.

## Step 3 — Tests: the fingerprint and the worked example

**The Target.** Pin `cdf(μ) = 0.5`, the 68–95–99.7 rule, symmetry, stdlib agreement, validation, and the rice factory — the numbers readers of the book will check your library against.

**The Concept.** The 68–95–99.7 rule is the Normal's fingerprint: within one, two, three standard deviations of the mean live (to four decimals) 68.27%, 95.45%, 99.73% of the probability. Testing all three at once catches a whole family of sign, scale, and √2 errors — a wrong CDF rarely keeps all three intervals correct simultaneously. The rice-factory test then pins a *worked example* with the exact value printed in the book (0.0478), so prose and library can never drift apart silently.

**The Implementation.** `distkit/tests/test_normal.py` (core cases):

```python
import math
import statistics

import pytest

from distkit.dist import Normal


class TestNormalMoments:
    @pytest.mark.parametrize("mu,sigma", [(0, 1), (100, 3), (-5, 0.5), (12, 30)])
    def test_mean_equals_mu(self, mu, sigma):
        assert Normal(mu, sigma).mean() == pytest.approx(mu)

    @pytest.mark.parametrize("mu,sigma", [(0, 1), (100, 3), (-5, 0.5), (12, 30)])
    def test_variance_equals_sigma_squared(self, mu, sigma):
        assert Normal(mu, sigma).variance() == pytest.approx(sigma**2)


class TestNormalCDF:
    def test_cdf_at_mean_is_half(self):
        assert Normal(100, 3).cdf(100) == pytest.approx(0.5)

    def test_cdf_matches_stdlib_normaldist(self):
        nd, ref = Normal(100, 3), statistics.NormalDist(100, 3)
        for y in (91.0, 97.0, 100.0, 106.0, 109.0):
            assert nd.cdf(y) == pytest.approx(ref.cdf(y), abs=1e-9)

    def test_68_rule(self):
        d = Normal(100, 3)
        assert d.cdf(103) - d.cdf(97) == pytest.approx(0.6827, abs=0.001)

    def test_95_rule(self):
        d = Normal(100, 3)
        assert d.cdf(106) - d.cdf(94) == pytest.approx(0.9545, abs=0.001)

    def test_997_rule(self):
        d = Normal(100, 3)
        assert d.cdf(109) - d.cdf(91) == pytest.approx(0.9973, abs=0.001)

    def test_rice_factory_example(self):
        # The book's worked example: P(Y < 95) for Y ~ N(100, 9).
        assert Normal(100, 3).cdf(95) == pytest.approx(0.0478, abs=5e-4)


class TestNormalValidation:
    @pytest.mark.parametrize("bad", [0.0, -1.5])
    def test_rejects_bad_sigma(self, bad):
        with pytest.raises(ValueError, match="sigma"):
            Normal(0.0, bad)
```

**The Verification.**

```bash
pytest tests/test_normal.py 2>&1 | tail -3
```

*Expected:* all green. *Troubleshooting:* `test_pdf_integrates_to_one` (in the shipped suite) integrates over μ ± 12σ — if you extended it to infinite bounds and watched scipy return ≈ 1e-11, that is the windowing pitfall from the book's Part 3: quad's sample points never find a bell centred at 100 unless you tell them where to look.

> **Deep Dive & Reference — `erf` vs `statistics.NormalDist` vs scipy.** Three ways to get the same CDF, and the suite uses all three deliberately. `math.erf` is the dependency-free workhorse (the class itself). `statistics.NormalDist` is the standard library's own Normal object — an independent implementation one import away, ideal as a referee. scipy's `norm.cdf` is the industry default and the closest to how production code will consume the library. When three independent implementations agree to 1e-9, the remaining risk is in your *call site*, not your arithmetic — which is exactly where the σ-vs-σ² tests aim.

> **Deep Dive & Reference — type safety at the boundaries.** The class stores whatever floats it receives; Python does not enforce annotations. The suite documents the contract instead: `mu` may be any finite float, `sigma` must be a positive finite float (`nan` is rejected by `_require` because every comparison with `nan` is False), and `sample(n)` requires a positive integer (enforced in the sampler, Part 4). For stricter boundaries, validate in the caller — a library that raises `TypeError` for type sins on every call pays a tax every honest caller also pays.

**Next:** [Part 4 — Sampling & the Moments Service](./part-04-sampling-and-the-moments-service.md).
