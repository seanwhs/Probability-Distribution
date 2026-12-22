> Status: Completed [Parts 0–4] | Active: [Part 5] | Next: [Part 6]

# Part 5 — Testing Deep Dive

Fifty-four tests, one philosophy: **every mathematical claim in the book becomes a named, failing-on-regression test.** This part walks the suite's design — what to test, at which tolerance, and why each category earns its place.

## Step 1 — The four families of numerical tests

**The Target.** A mental model for organising any numerical test suite.

**The Concept.** Numerical code needs four test families, each catching a different species of bug:

1. **Identity tests** — invariants that must hold for *every* parameter: PMF sums to 1; CDF is monotone; `cdf(μ) = 0.5`. One failing identity indicts infinitely many inputs.
2. **Cross-check tests** — compare against an independent implementation (scipy, `statistics.NormalDist`). Two implementations disagreeing means one is wrong; they never disagree by accident.
3. **Worked-example tests** — pin the exact numbers printed in the book (0.0183, 0.0478, 0.1954). Prose and code can never drift apart silently.
4. **Property/simulation tests** — seeded samples converge to closed forms within loose tolerances. This is the Law of Large Numbers turned into a linter.

**The Implementation.** Nothing to write in this step — the taxonomy below maps to files you already have.

| Family | Example test | Catches |
|---|---|---|
| Identity | `test_pmf_sums_to_one` | normalisation constants, sign errors |
| Cross-check | `test_pmf_matches_scipy` | formula typos, misread parameters |
| Worked example | `test_worked_example_values` | doc/code drift, accidental "simplifications" |
| Property | `test_errors_shrink_like_inv_sqrt_n` | silently swapped conventions (`ddof`), scale bugs |

**The Verification.** `pytest --collect-only -q | tail -3` — count the collected tests (54 in the shipped suite) and eyeball the names: each is a claim, not a function call.

## Step 2 — Tolerances: how equal is equal?

**The Target.** Float comparisons that neither flatter (too loose) nor flake (too tight).

**The Concept.** `pytest.approx` defaults to relative tolerance `1e-6`, which is wrong for probability masses: for `pmf(0)` at λ = 0.3 (≈ 0.741) it is fine, but for `pmf(40)` at λ = 0.3 (≈ 3e-35) any relative comparison is noise on noise. The house pattern is **combined tolerance**: `rel=1e-9, abs=1e-15` — relative for ordinary magnitudes, absolute floor near zero. For simulation tests, tolerance is set by Monte Carlo noise, not float precision: the empirical mean of 400,000 Poisson(4) draws has standard error `2/√400000 ≈ 0.0032`, so `abs=0.03` gives a nine-sigma cushion without testing nothing.

**The Implementation.** The three tiers, as used in the shipped suite:

```python
# Tier 1: exact closed forms - as tight as floats allow
assert Poisson(4.0).mean() == pytest.approx(4.0)

# Tier 2: independent implementations - relative with an absolute floor
assert p.pmf(y) == pytest.approx(sps.poisson.pmf(y, lam), rel=1e-9, abs=1e-15)

# Tier 3: simulation - tolerance set by Monte Carlo standard error, with headroom
assert data.mean() == pytest.approx(4.0, abs=0.03)
```

**The Verification.** Deliberately break one: change `abs=1e-15` to `rel=1e-15` in the scipy cross-check and re-run — watch parametrised cases start flaking or failing at tiny masses, then restore. Experiencing the flake once teaches more than any rule.

## Step 3 — Error paths and edge cases

**The Target.** Tests for what the code *refuses* to do — because a validation that is never tested is a rumour.

**The Concept.** Every `ValueError` raised at the boundary is a promise; `pytest.raises(ValueError, match="lambda_")` is how you hold it to its word. The `match` string is load-bearing: it asserts the error *message* names the parameter, which is what makes CLI errors readable (Part 6) and user bug reports actionable. Edge cases worth their slots: λ = 0 (rejected), λ = nan (rejected — every comparison with nan is False, so `_require` fires), y = 0 for the PMF (accepted, important), λ = 800 (accepted, log-space pays off), n = 0 for sampling (rejected before touching the generator).

**The Implementation.** Representative shipped tests:

```python
@pytest.mark.parametrize("bad", [0.0, -1.0, -0.001])
def test_rejects_non_positive_lambda(self, bad):
    with pytest.raises(ValueError, match="lambda_"):
        Poisson(bad)

def test_pmf_stable_for_large_lambda(self):
    big = Poisson(800.0)
    assert math.isfinite(big.pmf(800)) and big.pmf(800) > 0

def test_negative_mass_is_zero(self):
    assert Poisson(4.0).pmf(-1) == 0.0
```

**The Verification.**

```bash
pytest tests/ -k "rejects or stable or negative" -v 2>&1 | tail -8
python -c "from distkit import Poisson; Poisson(float('nan'))"
```

*Expected:* all selected tests pass, and the last command exits with `ValueError: lambda_ (nan) must be > 0` — nan is refused, not propagated.

## Step 4 — Speed, timeouts, and the whole suite

**The Target.** The full suite green in under a second, with a hard ceiling so it can never hang a CI run.

**The Concept.** Slow suites stop being run; hung suites stop being trusted. Two defences ship in `pyproject.toml`: tests stay under a second by keeping simulation sizes at 10⁵–10⁶ (enough for `1e-3`-level checks — tighter tolerances belong to the demo, not CI), and `pytest-timeout` enforces `--timeout=120` so a wedged test fails loudly instead of eating a CI minute budget forever. Analogy: a smoke detector that also has a fire brigade deadline — one warns, the other guarantees the end of the shift.

**The Implementation.** Already shipped in `pyproject.toml`:

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-q --timeout=120"
```

**The Verification.**

```bash
time pytest
```

*Expected (actual, from this repository's build):*

```text
......................................................                   [100%]
54 passed in 0.75s
```

*Troubleshooting:* if a simulation test fails on your machine but not CI, check numpy version differences first (Generator streams are stable, but platform BLAS variance can nudge the last decimal — bump that test's tolerance one notch; the tiers exist for exactly this).

> **Deep Dive & Reference — coverage as a map, not a score.** `pytest --cov=distkit --cov-report=term` (add `pytest-cov` locally, keep it out of CI's critical path) will show the core at 100% with `report.py` partially covered — python-docx work is exercised by the CLI test in Part 6 instead. Chasing a global 100% would mean mocking a word processor; the honest target is *every branch that carries math or validation*, and every exception path. Coverage tells you where untested code hides; it cannot tell you the tests are meaningful — the four families do that.

> **Deep Dive & Reference — property-based testing, the next step.** Hypothesis-style testing would generate random (λ, y) pairs and assert invariants (`pmf ≥ 0`, sum ≈ 1, CDF monotone) across thousands of inputs. The shipped suite approximates the idea with parametrised sweeps — fixed grids chosen to cover regimes (tiny λ, ordinary λ, huge λ). Upgrading to true property tests is the natural continuation project after Part 7; the identities to assert are already written down in Step 1.

**Next:** [Part 6 — CLI & Report Generator](./part-06-cli-and-report-generator.md).
