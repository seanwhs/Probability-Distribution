# Lab 6 — Build & Verify `distkit`

## Goals

1. Extend the toolkit with a validated, seeded `Bernoulli` sampler of your own.
2. Pin a new closed form with a test, in the house style.
3. Diagnose two seeded bugs: an overflow and a constructor foot-gun.

## Core exercise: add `Bernoulli` (if not already present)

Following the Poisson class as the template, implement `Bernoulli(p)` as a frozen dataclass: validate `0 ≤ p ≤ 1` (raise `ValueError` with the offending value in the message), implement `pmf`, `cdf` (sum of two masses), `mean`, `variance`, and a seeded `sample` that uses `rng.random(n).round()`. Then add `tests/test_bernoulli.py` with: moments equal p and p(1−p) across a parametrised sweep; PMF sums to 1; validation raises; seeded sampling is bit-reproducible; and empirical moments at n = 200,000 land within 0.01 of p. Run `pytest` — expect `54 passed` plus your new tests (the shipped package already includes `Bernoulli`; write yours first, then diff against the shipped one).

## Debugging challenge 1: the NaN PMF

A "performance optimised" PMF removes the log-space machinery:

```python
def pmf_fast(self, y: int) -> float:
    return math.exp(-self.lambda_) * self.lambda_**y / math.factorial(y)
```

Demonstrate the failure at `lambda_ = 800, y = 800`: call it, catch the outcome, and record what happens (`OverflowError`, `0.0`, or `nan` — say which, and name which factor overflows first). Then show the log-space line that fixes it and the two-line test that would have caught it before review:

```python
def test_pmf_stable_for_large_lambda(self):
    big = Poisson(800.0)
    assert math.isfinite(big.pmf(800)) and big.pmf(800) > 0
```

## Debugging challenge 2: the 68% test that fails

A teammate asserts the 68-rule with a wrong constructor and sees the test fail:

```python
def test_68_rule_wrong(self):
    d = Normal(100, 9)                    # passed the VARIANCE by mistake
    p = d.cdf(109) - d.cdf(91)            # meant +-3 sigma = +-9? or +-sigma?
    assert p == pytest.approx(0.6827, abs=0.001)
```

Run it. Compute what `d.cdf(109) − d.cdf(91)` actually equals for σ = 9 (use `Normal(100, 9)`), then give the corrected constructor *and* the corrected band so the test asserts ±1σ with σ = 3. Write the one-sentence class comment that would have prevented this.

## Worksheet: verification ledger

| Claim (book section) | Test name | Status in your run |
|---|---|---|
| `E[Y] = λ`, `Var[Y] = λ` (Part 2) | `test_mean_equals_lambda`, `test_variance_equals_lambda` | |
| PMF sums to 1 (Part 2) | `test_pmf_sums_to_one` | |
| Worked example values (Part 2) | `test_worked_example_values` | |
| `E[Y] = μ`, `Var[Y] = σ²` (Part 4) | `test_mean_equals_mu`, `test_variance_equals_sigma_squared` | |
| `cdf(μ) = 0.5` (Part 4) | `test_cdf_at_mean_is_half` | |
| 68–95–99.7 (Part 4) | `test_68_rule`, `test_95_rule`, `test_997_rule` | |
| Rice factory 4.78% (Part 4) | `test_rice_factory_example` | |
| Sweep errors shrink (Part 5) | `test_errors_shrink_like_inv_sqrt_n` | |

## Checklist

- [ ] Own `Bernoulli` implemented and tested before diffing
- [ ] Overflow bug reproduced, explained, and test-guarded
- [ ] Sigma bug fixed with both constructor and band corrected
- [ ] Full suite green (`pytest` exit 0) with the ledger filled in

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Class + test written in house style | | | | |
| Can explain log-space necessity at λ = 800 | | | | |
| Instantly recognises σ vs σ² failures | | | | |
