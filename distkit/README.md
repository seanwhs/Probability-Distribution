# distkit

A small, production-minded Python toolkit for the two probability
distributions that dominate engineering practice:

* **Poisson** `Y ~ Po(lambda)` -- counts of independent events per interval
* **Normal** `Y ~ N(mu, sigma^2)` -- continuous quantities clustered around a mean

`distkit` exists to make the mathematical objects *runnable*: the closed-form
results derived in the **Probability Distributions Masterclass** book
(`E[Y] = lambda`, `Var[Y] = lambda`, `E[Y] = mu`, `Var[Y] = sigma^2`) are
implemented here, pinned by tests, and cross-checked against large samples
so you can watch the math come true.

## Install

```bash
cd distkit
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
```

## Use

```python
from distkit import Poisson, Normal, compare

poisson = Poisson(4.0)
print(poisson.pmf(0), poisson.mean(), poisson.variance())   # 0.0183 4.0 4.0

normal = Normal(100, 3)
print(normal.cdf(100), normal.variance())                    # 0.5 9.0

print(compare(poisson, n=1_000_000))                         # analytic vs empirical
```

## CLI

```bash
python -m distkit demo     # analytic vs empirical moments at n = 1,000,000
python -m distkit verify   # fast closed-form self-checks (all-green in <1 s)
python -m distkit report --lambda 4 --out report.docx   # needs distkit[report]
```

## Layers

| Layer | Module | Responsibility |
|---|---|---|
| Core | `dist.py` | `Poisson`, `Normal`, `Bernoulli` -- pure math, frozen dataclasses |
| Services | `sampler.py`, `moments.py` | seeded sampling; analytic-vs-empirical verification |
| Reporting | `report.py` | sample -> one-page docx write-up |
| CLI | `cli.py` | `demo`, `verify`, `report` subcommands |

Dependencies point downward only; `scipy` is used by the test suite as a
cross-check, never by the core.

## Tests

```bash
pytest            # every closed form in the book is pinned
```

MIT licensed. Sample data in examples is simulated (seeded) data, not real
measurements.
