> Status: Completed [—] | Active: [Part 0] | Next: [Part 1]

# Part 0 — Introduction, Architecture & Setup

Welcome to the **Distribution Workbench** series. In eight parts you will build `distkit` — a small, production-minded Python package for the Poisson and Normal distributions — from an empty directory to a tested, documented, CI-ready repository. Every implementation step follows the same four beats: **The Target** (what we achieve), **The Concept** (what/why/how, with an analogy), **The Implementation** (complete code, exact paths, "why" comments), and **The Verification** (commands, expected output, troubleshooting).

## 1. Product & Learning Outcomes

**The product.** `distkit` turns the two most useful distributions in engineering into runnable objects:

* `Poisson(lambda_)` — counts of independent events per interval (alerts per hour, requests per second, defects per batch).
* `Normal(mu, sigma)` — continuous measurements clustered around a mean (fill weights, sensor noise, averaged latencies).

Alongside them ship a seeded sampling service, a moments service that verifies the closed forms against large samples, a docx report generator, a CLI, and a pytest suite that pins every mathematical claim from the companion book.

**Learning outcomes.** After Part 7 you can:

1. Model a random quantity as a distribution and defend the choice with a variance ratio and a QQ plot.
2. Derive `E[Y] = λ`, `Var[Y] = λ`, `E[Y] = μ`, `Var[Y] = σ²` — and explain each algebra step out loud.
3. Structure a small library in layers (core → services → reporting → CLI) with validation at the boundary and reproducible randomness.
4. Write property-style tests that make "the math is right" a checkable claim.
5. Ship: packaging, README, CI, timeouts in the test suite, and a release checklist.

## 2. Target Audience & Prerequisites

You are welcome here if you have written a little Python (functions, loops, classes), met a bell curve once or twice, and want to *own* the material instead of renting it. Nothing else is assumed; every probabilistic concept is introduced from zero.

| Prerequisite | Level needed | Refresher |
|---|---|---|
| Python | read a `dataclass`, a `for`, a type hint | Part 1 builds the abstractions from scratch |
| Terminal | run commands, create directories | every step lists exact commands |
| Calculus | high-school derivatives, "area under a curve" | Part 3 of the book re-teaches the toolkit |
| Git | clone, commit, push | only needed for the CI part |

## 3. End-to-End System Architecture

The architecture is four layers with dependencies pointing downward only — the CLI may call services, services may call the core, nothing points up.

```mermaid
flowchart TD
    CLI["cli.py<br/>demo | verify | report"] --> SVC["sampler.py + moments.py<br/>seeded sampling · analytic vs empirical"]
    CLI --> REP["report.py<br/>sample → docx write-up"]
    SVC --> CORE["dist.py<br/>Poisson · Normal · Bernoulli (frozen dataclasses)"]
    REP --> CORE
    TESTS["tests/ (pytest, pinned closed forms)"] --> CORE
    TESTS --> SVC
```

The same picture, character-drawn, for anywhere Mermaid does not render:

```text
            +---------------------------------------------+
            |  CLI layer        cli.py                     |
            |  demo | verify | report   (+ --verbose)     |
            +------------------+--------------------------+
                               |
        +----------------------+----------------------+
        |  Services layer                             |
        |  sampler.py (seeded draws)                  |
        |  moments.py (analytic vs empirical sweep)   |
        +---------------+-------------+---------------+
                        |             |
        +---------------v---+   +-----v------------------------+
        |  Reporting layer  |   |  Verification (tests/)       |
        |  report.py docx   |   |  pytest: every closed form   |
        +---------+---------+   |  pinned + cross-checked      |
                  |             +------------------------------+
        +---------v-----------------------------+
        |  Core layer      dist.py              |
        |  Poisson(lambda_)  Normal(mu, sigma)   |
        |  Bernoulli(p) -- frozen dataclasses    |
        +---------------------------------------+
```

Three rules keep the design honest. **Validation at the boundary:** parameters are checked in `__post_init__`, so no `Poisson(0)` can ever exist downstream. **Reproducibility as a feature:** every sampler takes an explicit seed; same seed, same samples, any machine. **scipy is a referee, not a dependency:** the core uses only the standard library and numpy; scipy appears in tests to cross-check answers independently.

## 4. Series Roadmap & Milestones

| Part | Deliverable | Milestone you can verify |
|---|---|---|
| 0 — Introduction | Architecture, workspace, conventions | `python -c "import numpy"` works; tree matches |
| 1 — Setup & core abstractions | Package skeleton, base classes, validation | `pytest` collects; `Poisson(-1)` raises |
| 2 — Poisson | Full `Poisson` class, log-space PMF | PMF matches scipy at 3 rates; moments are λ |
| 3 — Normal | Full `Normal` class with `erf`-based CDF | 68/95/99.7 rule passes; PDF integrates to 1 |
| 4 — Sampling & moments | `sampler.py`, `moments.py`, sweep ladder | Demo table within 1e-3 at n = 1,000,000 |
| 5 — Testing deep dive | Property-style suite, error paths, coverage | 50+ tests green in under a second |
| 6 — CLI & reporting | `cli.py`, `report.py`, logging, timeouts | `distkit verify` prints all-green; docx written |
| 7 — Packaging & CI | pyproject metadata, GitHub Actions, release | CI green on push; wheel builds cleanly |

## 5. Workspace Directory Tree & Setup

This is the tree you are building towards — every later part fills in exactly one slice of it:

```text
distkit/
├── pyproject.toml          # metadata, dependencies, pytest config
├── README.md               # the one-page pitch + usage
├── src/
│   └── distkit/
│       ├── __init__.py     # public exports
│       ├── __main__.py     # enables python -m distkit
│       ├── dist.py         # Part 1-3: base classes + Poisson + Normal
│       ├── sampler.py      # Part 4: seeded sampling
│       ├── moments.py      # Part 4: verification service
│       ├── report.py       # Part 6: docx report generator
│       └── cli.py          # Part 6: command-line interface
└── tests/
    ├── test_poisson.py     # Part 2
    ├── test_normal.py      # Part 3
    └── test_moments.py     # Part 4-5
```

**Setup — The Target.** A clean virtual environment with numpy, pytest, scipy (test-time referee), and the package installed in editable mode.

**Setup — The Concept.** A virtual environment is a private Python locker: the packages you install stay inside one folder, so experiments cannot damage each other. Editable mode (`pip install -e .`) points Python at your source directory, so edits apply instantly — the standard inner loop for library work.

**Setup — The Implementation.**

```bash
mkdir -p pdcourse && cd pdcourse
python3 --version               # 3.10 or newer
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install "numpy>=1.24" "pytest>=7.4" "pytest-timeout>=2.3" "scipy>=1.10"
mkdir -p distkit/src/distkit distkit/tests
```

**Setup — The Verification.**

```bash
python -c "import numpy; print(numpy.__version__)"    # 1.24+
pytest --version                                       # 7.4+
ls distkit/src distkit/tests                           # both exist, empty
```

*Expected:* version numbers print without error and both directories exist. *Troubleshooting:* if `python3 -m venv` fails on Debian/Ubuntu, install `python3-venv`; if `pip` resolves slowly, that is fine — these are four small packages.

> **Deep Dive & Reference — why a `src/` layout?** Two layouts compete: package next to `tests/` ("flat") and package under `src/`. The `src/` layout forces the installed package to be imported — you can never accidentally import the folder you are sitting in, which hides missing files until your users find them. CI from a clean checkout, as in Part 7, catches what flat layouts hide. The cost is one extra flag (`pip install -e .`), which you are paying exactly once.

**Next:** [Part 1 — Project Setup & Core Abstractions](./part-01-project-setup-and-core-abstractions.md).
