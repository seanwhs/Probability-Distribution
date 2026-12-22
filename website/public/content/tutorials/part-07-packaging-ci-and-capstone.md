> Status: Completed [Parts 0–6] | Active: [Part 7] | Next: [Series complete — run the capstone]

# Part 7 — Packaging, CI & Capstone

The series finale: `distkit` leaves your laptop. A wheel builds from clean sources, GitHub Actions installs, verifies, and tests it on every push, and the release checklist turns "works on my machine" into a repeatable artefact. Then the capstone hands the toolkit back to you — with real data.

## Step 1 — Building a wheel

**The Target.** `python -m build` producing a wheel and an sdist from a clean checkout, with metadata that makes the package presentable on any index.

**The Concept.** A **wheel** is the installable zip of your package; an **sdist** is the source distribution that pip can build from. Build them from a *clean* tree — stray `__pycache__` or a stale editable install can make a wheel that works only on your machine. `pyproject.toml` from Part 1 already carries the metadata (name, version, requires-python, classifiers, extras); the build step just packages it.

**The Implementation.**

```bash
pip install build
python -m build            # produces dist/distkit-1.0.0.tar.gz and .whl
```

**The Verification.**

```bash
ls dist/
pip install dist/distkit-1.0.0-py3-none-any.whl --force-reinstall --no-deps
python -m distkit verify   # distkit verify: all 8 checks passed.
```

*Expected:* both artefacts listed, and the wheel-installed copy passes verification. *Troubleshooting:* `ModuleNotFoundError` after wheel install means `src/` layout + `[tool.setuptools.packages.find] where = ["src"]` were not both present — the wheel packaged nothing.

## Step 2 — The GitHub Actions workflow

**The Target.** `.github/workflows/ci.yml`: on every push and pull request, on Python 3.10–3.12, install, verify, test.

**The Concept.** CI is the colleague who runs your checklist without skipping steps. The pipeline mirrors this series exactly: install with the dev extras (scipy included, so cross-checks run), run `distkit verify` (the exit-code contract from Part 6 gates the build), then `pytest` with its 120-second timeout. A matrix over Python versions catches "works on 3.12, broke on 3.10" before your users do.

**The Implementation.** `.github/workflows/ci.yml` inside the `distkit` repo:

```yaml
name: ci
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.10", "3.11", "3.12"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
          cache: pip
      - name: Install
        run: pip install -e ".[dev]"
      - name: Closed-form self-checks
        run: python -m distkit verify
      - name: Test suite
        run: pytest --timeout=120
```

**The Verification.** Push to GitHub, open the Actions tab: three green runs (one per Python version), each completing in under two minutes. *Expected logs:* `distkit verify: all 8 checks passed.` followed by `54 passed`. *Troubleshooting:* cache warnings are benign; a red matrix cell for one version only is exactly the version-drift signal the matrix exists to surface.

## Step 3 — The release checklist

**The Target.** A repeatable, seven-box checklist that turns a good day into a release.

**The Concept.** Releases fail on the boring steps, so the checklist is boring on purpose: version bumped, changelog line, wheel from clean tree, suite green on CI, verify green *from the wheel*, README examples run verbatim, and the git tag pushed. Every box is one command — no box requires judgement.

**The Implementation.** Keep this in `RELEASE.md`:

```text
Release checklist
[ ] Version bumped in pyproject.toml (and __init__.__version__)
[ ] One-line change note added to CHANGELOG.md
[ ] python -m build from a clean clone (not your working tree)
[ ] CI green on the release commit (all matrix cells)
[ ] pip install dist/*.whl && python -m distkit verify  ->  8/8
[ ] README quickstart commands executed verbatim in a fresh venv
[ ] git tag vX.Y.Z && git push --tags
```

**The Verification.** Run the checklist for `v1.0.0` — you are doing it exactly once for real, which is the point.

## Step 4 — Capstone: put `distkit` to work

**The Target.** A 30-day count study on data you care about, executed with the toolkit — the same study the companion workbook's Lab 9 grades in detail.

**The Concept.** The series began with "make the objects runnable"; the capstone is where runnability pays rent. The playbook is five moves: plot, moments, fit-and-check, simulate, decide. Every move is one or two `distkit`/scipy calls you have already met — the engineering work is *wiring them in order and writing down what they said*.

**The Implementation.**

```python
import numpy as np
from scipy import stats

days = np.array([2, 6, 5, 4, 10, 7, 3, 6, 2, 5, 2, 16, 8, 2, 3, 9, 8,
                 14, 7, 10, 3, 2, 25, 1, 18, 10, 21, 5, 6, 1])  # or your own

lam = days.mean()                       # Poisson fit
ratio = days.var(ddof=0) / days.mean()  # > 2 means: think Negative Binomial
sim = np.random.default_rng(2026).poisson(lam, size=10_000)
print("ratio:", round(ratio, 2))
print("P90/P95/P99:", [int(np.quantile(sim, q)) for q in (0.9, 0.95, 0.99)])
print("P(day >= 15), Poisson:", round(stats.poisson.sf(14, lam), 4))
```

**The Verification.** For the seeded dataset above the output is `ratio: 4.84`, `P90/P95/P99: [11, 12, 15]`, and Poisson tail `0.0088` — while the variance-matched Negative Binomial puts the same tail at `0.1168`. The model choice moves the answer by an order of magnitude; that comparison *is* the deliverable. Write the one-page memo (workbook Lab 9 has the template and the full worked answer).

> **Deep Dive & Reference — where to take the project next.** Four extensions, in rising order of effort: (1) a `Geometric(p)` class — the CDF has a closed form, `1 − (1−p)^y`, so tests are exact; (2) a `Gamma(shape, rate)` class via `scipy.special.gammainc` for the CDF — the first class where the closed-form CDF needs a special function; (3) true property-based tests with Hypothesis over random (λ, y) grids; (4) a FastAPI service exposing `pmf`/`cdf` over HTTP with pydantic validation at the boundary — the same validation discipline, one network hop further out. Each one reuses this series' pattern: contract at the boundary, facts in the code, claims pinned by tests.

> **Deep Dive & Reference — the series, in one table.**

| Claim | Where derived | Where pinned |
|---|---|---|
| `E[Y] = λ`, `Var[Y] = λ` | book Part 2 | `test_poisson.py::TestPoissonMoments` |
| PMF normalisation via `eˣ` Taylor | book Part 2 | `test_pmf_sums_to_one` |
| Log-space PMF survives λ = 800 | this series, Part 2 | `test_pmf_stable_for_large_lambda` |
| `E[Y] = μ`, `Var[Y] = σ²` | book Part 4 | `test_normal.py::TestNormalMoments` |
| 68–95–99.7 | book Part 4 | `test_68_rule` / `test_95_rule` / `test_997_rule` |
| Rice factory 4.78% | book Part 4 | `test_rice_factory_example` |
| Moments converge like `1/√n` | book Part 5 | `test_errors_shrink_like_inv_sqrt_n` |
| Exit codes 0/1/2 | this series, Part 6 | CI gates on `distkit verify` |

**The series is complete.** The companion workbook turns each part into labs with worked answer keys, the books carry the full derivations, and the learning website adds a 3-D Galton board where you can watch the binomial build itself. Go break something gently — that is the only way this material sticks.
