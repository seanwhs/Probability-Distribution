# Part 0 — Introduction & Blueprint Orientation

Before touching a single formula, we need a map. This part tells you what you will build, what you will be able to do afterwards, who the journey is for, how the system is shaped, and how your workspace is laid out. Fifteen minutes here saves hours later.

## What you will build

This course builds a small but production-minded Python toolkit — **`distkit`** — that models, samples, and reasons about the two probability distributions that show up again and again in real engineering work:

* **The Poisson distribution** `Y ~ Po(λ)` — the canonical model for *counts* of events in a fixed interval: requests per second, alerts per hour, defects per batch.
* **The Normal distribution** `Y ~ N(μ, σ²)` — the canonical model for *measurements* that cluster around a mean: fill weights, latencies after log-transform, averages of many small effects.

By the end you will have, in a single repository you can clone, push to GitHub, and run end-to-end:

* A typed distributions package with `pmf`, `pdf`, `cdf`, `mean`, `variance`, and `sample` for both families.
* A from-scratch numerical verification that the textbook closed-form moments actually match what the code computes from samples.
* The full hand derivations of those closed forms, with every algebra step written out.
* A small report generator that turns a sample into a docx write-up — closing the loop from data to distribution to document.

![distkit architecture: four layers with dependencies pointing downward](ASSETS:distkit-architecture.png)

The point is not to re-implement `scipy.stats` (we use scipy only for cross-checking in the tests). The point is to make the mathematical objects — random variables, PMFs, PDFs, expected values, variances — concrete, runnable, and testable.

## Concrete learning outcomes

After finishing this book you will be able to:

1. Read and write the formal definitions of a random variable, PMF, PDF, CDF, expected value, and variance — and explain each in plain English.
2. Derive `E[Y] = λ` and `Var[Y] = λ` for `Y ~ Po(λ)` from first principles, using the Taylor series of e^x.
3. Derive `E[Y] = μ` and `Var[Y] = σ²` for `Y ~ N(μ, σ²)` using a change of variables, the Gaussian integral, and integration by parts.
4. Choose between Poisson, Normal, and their simpler cousins for a given problem — and justify the choice with a plot and two moments.
5. Implement both distributions in clean, tested, type-annotated Python, with input validation and reproducible sampling.
6. Compute realistic operational numbers: staffing percentiles, tail probabilities, and confidence intervals that survive review.

## Who this book is for, and what you need

The ideal reader is smart and curious but not a mind-reader: you have written some code, you have seen a bell curve, and you want to own the material rather than rent it. Nothing else is assumed.

| Tool | Version | Why it is needed |
|---|---|---|
| Python | 3.10+ | dataclasses, type hints, `math.lgamma` |
| NumPy | 1.24+ | fast vectorised math and reproducible RNG |
| SciPy | 1.10+ | `scipy.stats` for cross-checking (dev only) |
| Matplotlib | 3.7+ | plotting distributions and convergence |
| pytest | 7+ | unit tests that pin the math down |
| Git | any recent | so the work can live on GitHub |

Every chapter's code runs inside the `distkit` package, whose full source ships with this book. Setup takes one command per step and is walked through in the tutorial series.

## Series roadmap and milestones

| Part | What it delivers | Milestone you can check |
|---|---|---|
| 0. Introduction | Orientation, architecture, conventions | Name every component; clean workspace |
| 1. Foundations | Random variables, PMF/PDF, CDF, E and Var | Compute E and Var for a small discrete variable by hand |
| 2. Poisson | Full derivation of E[Y]=λ, Var[Y]=λ | Reproduce the derivation on a blank sheet |
| 3. Integrals | Substitution, parts, Gaussian integral | Evaluate the three integrals the Normal needs |
| 4. Normal | Full derivation of E[Y]=μ, Var[Y]=σ² | Derive Normal moments end-to-end |
| 5. Implementation | `distkit` package, tests, CLI | pytest is green; demo prints the convergence table |
| 6. Deep Dive | Proofs, MGF, cheat sheets, pitfalls | One reference to return to |
| Appendices | Broader families; case studies | Pick the right model for your own data |

## Conventions used throughout

**Notation.** Capital `Y` (or `X`) is a random variable; lowercase `y` is one of its possible values. `P(Y = y)` and `p(y)` mean the same thing. `E[Y]` is expected value (also called the mean, written μ); `Var[Y]` is variance (written σ²). The tilde reads as "is distributed as" — `Y ~ Po(λ)` means Y is distributed as Poisson with rate λ.

**Distribution shorthand.** `U(a,b)` Uniform, `Bern(p)` Bernoulli, `B(n,p)` Binomial, `Po(λ)` Poisson, `N(μ, σ²)` Normal. Note that N takes the *variance* σ² as its second argument in notation, but our `Normal` class takes the *standard deviation* σ — matching numpy and scipy. That mismatch is the single most common silent bug in applied statistics, and we deal with it head-on in Part 4.

**Code identifiers.** Python class names are PascalCase (`Poisson`, `Normal`); functions and variables are snake_case (`sample`, `mean`). We write `lambda_` with a trailing underscore because `lambda` is a Python keyword, and `sigma` for the standard deviation.

> [!KEY]
> **The blueprint, in one panel.** Two distributions (Poisson for counts, Normal for measurements), two closed-form moment pairs to derive and verify, one small package (`distkit`) with four layers — Core, Services, Reporting, CLI — and one habit: never trust a formula you have not checked against a simulation.

## How to use the Four Questions panels

Each major concept is followed by a panel answering: What is it? Why does it matter? When do you use it (and when not)? How does it work step by step? Read them before the section if you want the executive summary, after it if you want to test yourself. The companion workbook turns each panel into an exercise.

> [!FOUR]
> **The Poisson distribution — the poster count.** *What:* the probability distribution of the number of independent events in a fixed interval, parameterised by an average rate λ. *Why:* queues, alerts, defects, arrivals — operations live and die by counts, and Poisson converts a rate into a full risk profile, not just an average. *When:* events are independent, the rate is stable, and two events never happen at the exact same instant; not when events cluster (use Negative Binomial). *How:* plug λ and the count y into the PMF `P(Y=y) = e^(−λ)·λ^y / y!`, or better, follow the derivation in Part 2 and verify it in Part 5.

> [!FOUR]
> **The Normal distribution — the poster measurement.** *What:* the symmetric bell-shaped distribution of a continuous quantity, parameterised by a mean μ and standard deviation σ. *Why:* averages of many independent effects become Normal regardless of their origin (the Central Limit Theorem), so the Normal is the default for sums, means, and noise. *When:* symmetric, unbounded measurements and large-sample averages; not for strictly positive, heavily skewed data (use Gamma or Lognormal). *How:* standardise to a z-score `z = (y − μ)/σ`, then read probabilities off one table — or follow the derivation in Part 4 and verify it in Part 5.
