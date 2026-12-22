> Status: Completed [Part 0] | Active: [Part 1] | Next: [Part 2]

# Part 1 — Project Setup & Core Abstractions

This part creates the package skeleton and the two base classes every distribution will inherit from. By the end, `distkit` exists, imports, validates its inputs, and logs what it is doing — even though it has no distributions yet.

## Step 1 — The packaging contract

**The Target.** A `pyproject.toml` that makes `pip install -e ".[dev]"` work, defines the test configuration once, and declares the package's promises (Python version, dependencies, extras).

**The Concept.** `pyproject.toml` is the single contract between your project and every tool that touches it: pip reads dependencies from it, setuptools reads the build recipe, pytest reads its config. Declaring extras like `[report]` keeps the core dependency-light — a user who only wants the math installs only numpy.

**The Implementation.** `distkit/pyproject.toml`:

```toml
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "distkit"
version = "1.0.0"
description = "A small, production-minded toolkit for the Poisson and Normal distributions."
requires-python = ">=3.10"
dependencies = ["numpy>=1.24"]

[project.optional-dependencies]
report = ["python-docx>=1.1"]
plot = ["matplotlib>=3.7"]
dev = ["pytest>=7.4", "pytest-timeout>=2.3", "scipy>=1.10"]

[project.scripts]
distkit = "distkit.cli:main"       # Part 6 wires this up

[tool.setuptools.packages.find]
where = ["src"]

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-q --timeout=120"       # a hung test fails after 2 minutes, not never
```

**The Verification.**

```bash
cd distkit
pip install -e ".[dev]"
python -c "import distkit"         # nothing exported yet - ImportError is expected until Step 3
pytest                             # "no tests ran" - fine for now
```

*Expected:* pip installs four packages into the venv; `pytest` exits cleanly with no tests collected. *Troubleshooting:* `error: Directory 'src' not found` means the directory tree from Part 0 was not created — go back one step.

## Step 2 — The distribution abstractions

**The Target.** Two abstract base classes — `DiscreteDistribution` for "how many" variables and `ContinuousDistribution` for "how much" variables — plus one shared validation helper.

**The Concept.** Both families answer the same five questions (shape, accumulated shape, mean, variance, sample), so both get the same method names: `pmf` or `pdf`, `cdf`, `mean`, `variance`, `sample`. That uniformity is what lets the *services* (Part 4) work on any distribution without caring which — it is polymorphism doing statistics bookkeeping. An abstract base class (ABC) is a contract: it declares the methods without implementing them, so forgetting one fails loudly at instantiation, not silently at 3 a.m.

**The Implementation.** `distkit/src/distkit/dist.py` (opening section):

```python
"""Core distribution classes: pure math, no I/O.

Every distribution is a frozen dataclass -- a value, not a stateful object.
Parameters are validated at construction time; bad parameters raise
ValueError immediately instead of failing silently later.
"""

from __future__ import annotations

import math
from abc import ABC, abstractmethod
from dataclasses import dataclass

import numpy as np


class DiscreteDistribution(ABC):
    """A random variable whose possible values can be listed: 0, 1, 2, ..."""

    @abstractmethod
    def pmf(self, y: int) -> float: ...

    @abstractmethod
    def mean(self) -> float: ...

    @abstractmethod
    def variance(self) -> float: ...

    def cdf(self, y: int) -> float:
        """F(y) = P(Y <= y): the PMF is a distribution, so this always converges."""
        return sum(self.pmf(k) for k in range(0, y + 1))

    @abstractmethod
    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray: ...


class ContinuousDistribution(ABC):
    """A random variable whose possible values form an interval."""

    @abstractmethod
    def pdf(self, y: float) -> float: ...

    @abstractmethod
    def cdf(self, y: float) -> float: ...

    @abstractmethod
    def mean(self) -> float: ...

    @abstractmethod
    def variance(self) -> float: ...

    @abstractmethod
    def sample(self, n: int, rng: np.random.Generator) -> np.ndarray: ...


def _require(name: str, value: float, minimum: float, exclusive: bool = True) -> None:
    """Shared validation: raise a clear ValueError at construction time."""
    ok = value > minimum if exclusive else value >= minimum
    if not ok:
        op = ">" if exclusive else ">="
        raise ValueError(f"{name} ({value!r}) must be {op} {minimum}")
```

Two "why" comments worth keeping forever. The CDF lives in the *base* class because summing a PMF is family-generic logic — subclasses should not repeat it. The `_require` helper exists because five classes will need the same check; one error-message format beats five.

**The Verification.**

```bash
python - <<'EOF'
from distkit.dist import DiscreteDistribution, ContinuousDistribution
try:
    DiscreteDistribution()          # abstract: must refuse
except TypeError as e:
    print("abstract refused:", str(e)[:60])
EOF
```

*Expected:* `abstract refused: Can't instantiate abstract class ...`. *Troubleshooting:* if instantiation succeeds, the `@abstractmethod` decorators were skipped — the contract does not exist yet.

## Step 3 — Validation in action (the Bernoulli atom)

**The Target.** The first concrete distribution: `Bernoulli(p)` — one yes/no trial — proving the whole pattern (frozen dataclass, validation, PMF, moments, seeded sampling) in twenty lines.

**The Concept.** The Bernoulli is the atom of the discrete world: a coin with success probability p. Its moments are almost embarrassingly simple — `E[Y] = p` because 0 and 1 are their own squares — which makes it the perfect first test of the machinery. A *frozen* dataclass forbids attribute assignment after creation: distributions are values, like integers, not objects with moods.

**The Implementation.** Append to `dist.py`:

```python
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
```

The sampling line deserves its "why": `rng.random(n)` gives n uniforms on [0, 1); rounding at 0.5 maps exactly a p-fraction of them to 1 *in expectation*, and taking the rng as a parameter (not creating one) hands reproducibility policy to the caller.

**The Verification.**

```bash
python - <<'EOF'
from distkit.dist import Bernoulli
b = Bernoulli(0.3)
print(b.pmf(0), b.pmf(1), b.mean(), b.variance())   # 0.7 0.3 0.3 0.21
for bad in (-0.1, 1.1):
    try:
        Bernoulli(bad)
    except ValueError as e:
        print("rejected:", e)
EOF
```

*Expected:* exactly `0.7 0.3 0.3 0.21` and two rejection messages. *Troubleshooting:* `FrozenInstanceError` means you tried to set an attribute — that guard is the design working.

## Step 4 — Public exports and logging hygiene

**The Target.** A stable public API surface (`from distkit import Bernoulli`) and structured debug logging that never prints by default.

**The Concept.** The `__init__.py` is your library's front door: whatever it exports, users import; whatever it hides, you may refactor freely. Logging follows the library rule — get a module logger (`logging.getLogger("distkit....")`), *never* configure handlers inside the library (that is the application's job), and let `--verbose` flags in the CLI (Part 6) turn the level up. This is also the package's whole secret-hygiene posture, stated once: **no network calls, no environment variables for behaviour, no secrets anywhere** — if a future feature needs credentials, it belongs in a service, not in a math package.

**The Implementation.** `distkit/src/distkit/__init__.py`:

```python
"""distkit -- the Poisson and Normal distributions, runnable and verified."""

from distkit.dist import Bernoulli, ContinuousDistribution, DiscreteDistribution

__version__ = "1.0.0"

__all__ = ["Bernoulli", "ContinuousDistribution", "DiscreteDistribution", "__version__"]
```

(The file grows as later parts add `Poisson`, `Normal`, and the services — the shipped version exports the full set.)

**The Verification.**

```bash
python -c "from distkit import Bernoulli; print(Bernoulli(0.5).mean())"   # 0.5
python -c "import distkit; print(distkit.__version__)"                    # 1.0.0
```

*Expected:* `0.5` and `1.0.0`. *Troubleshooting:* `ModuleNotFoundError` on a fresh shell means the venv is not active.

> **Deep Dive & Reference — frozen dataclasses vs `NamedTuple` vs plain classes.** A `NamedTuple` is also immutable but gives up methods-with-state ergonomics and dataclass defaults. A plain class gives up the free `__init__`, `__repr__`, and `__eq__` — and equality matters here: `Poisson(4) == Poisson(4)` should be true like `4 == 4`. Frozen dataclasses buy all three properties for one decorator; the only cost is remembering `object.__setattr__` tricks are off-limits (we never need them).

> **Deep Dive & Reference — error handling at the boundary.** Every bad value becomes a `ValueError` at construction, with the parameter name and offending value in the message. That single convention means CLI code (Part 6) can catch one exception type and print one readable line, and test code (Part 5) can assert one match string. Fail fast, fail loud, fail at the edge.

**Next:** [Part 2 — The Poisson Distribution](./part-02-the-poisson-distribution.md).
