# Part 6 — Deep Dive & Reference

This part consolidates the proofs, gathers the cheat-sheet tables, defines every term in one place, and catalogues the pitfalls that catch practitioners. It is the shelf you return to long after the derivations have faded from memory.

## Proof: the variance identity

**Theorem.** For any random variable Y with finite `E[Y²]`:

$$Var[Y] = E[Y^{2}] - (E[Y])^{2}$$

**Proof.** Let μ = `E[Y]`. By definition `Var[Y] = E[(Y − μ)²]`. Expand the square: `(Y − μ)² = Y² − 2μY + μ²`. Take expectations and use linearity:

$$E[Y^{2}] - 2\mu\,E[Y] + \mu^{2} = E[Y^{2}] - 2\mu^{2} + \mu^{2} = E[Y^{2}] - \mu^{2} \qquad \blacksquare$$

The load-bearing wall is **linearity of expectation** — it is what lets us distribute E over the sum — and linearity holds for *any* random variable, dependent or independent, discrete or continuous. That is why the identity is universal and why it powered both big derivations without a single independence check.

## Proof: linearity of expectation

**Theorem.** For any random variables X and Y and constants a, b:

$$E[aX + bY] = a\,E[X] + b\,E[Y]$$

**Proof sketch (discrete case).** The joint expectation sums over every pair of outcomes weighted by the joint probability; grouping terms by the value of X yields `a·E[X]`, grouping by Y yields `b·E[Y]` — the marginals reappear regardless of how X and Y move together. (The continuous case replaces sums with integrals; the cancellation is identical.)

The key point: nowhere does the proof use independence. This is why linearity is so powerful — it works on dependent variables, including the extreme case `Y = X`, where `E[2X] = 2E[X]` still holds while almost nothing else about sums survives dependence. (Variance, by contrast, *does* care: `Var[X + Y] = Var[X] + Var[Y]` needs independence — a favourite exam trap and a real production bug.)

## The Moment Generating Function route

There is a second road to every moment in this book. The **moment generating function** (MGF) of Y is `M(s) = E[e^{sY}]`; each derivative evaluated at s = 0 yields the corresponding moment: `M'(0) = E[Y]`, `M''(0) = E[Y²]`.

For the Normal, differentiating twice recovers `E[Y] = μ` and `E[Y²] = μ² + σ²`, hence `Var[Y] = σ²`:

$$M_{Y}(s) = \exp\left(\mu s + \frac{1}{2}\,\sigma^{2} s^{2}\right)$$

For the Poisson, the same two derivatives recover `E[Y] = λ` and `Var[Y] = λ`:

$$M_{Y}(s) = \exp\left(\lambda\,(e^{s} - 1)\right)$$

Why learn this route when direct integration works? Economy: one function generates every moment, sums of independent variables get MGFs that multiply, and recognising an MGF *identifies* a distribution (it is the fingerprint used in the Binomial-to-Poisson limit below). Direct integration teaches the mechanics; the MGF is the professional shortcut.

## Why the Poisson is the limit of the Binomial

**Statement.** If `Y_n ~ B(n, p_n)` and `n·p_n → λ` as n → ∞ with `p_n → 0`, then `Y_n` converges in distribution to `Po(λ)`.

**Why it works.** In `P(Y = y) = n!/(y!(n−y)!) · p^y · (1−p)^(n−y)`, the falling factorial `n(n−1)…(n−y+1)` tends to `n^y = (np)^y/p^y`, and `(1−p)^(n−y)` tends to `e^(−λ)` — the definition of the exponential function as a limit. What remains is exactly `e^(−λ)·λ^y/y!`.

**Practical rule.** For n ≥ 20 with p ≤ 0.05 (more conservatively n ≥ 100 and np ≤ 10), treat `B(n, p)` as `Po(np)`. The bolt factory of Appendix B uses exactly this: defects in a batch of 500 at a 1% rate are Binomial(500, 0.01) — and behave like Poisson(5) to within a thousandth everywhere.

## Cheat sheet: all formulas on one page

| Distribution | Notation | E[Y] | Var[Y] |
|---|---|---|---|
| Uniform | U(a,b) | (a+b)/2 | (b−a)²/12 |
| Bernoulli | Bern(p) | p | p(1−p) |
| Binomial | B(n,p) | np | np(1−p) |
| Geometric | Geom(p) | 1/p | (1−p)/p² |
| Negative Binomial | NB(r,p) | r/p | r(1−p)/p² |
| Poisson | Po(λ) | λ | λ |
| Normal | N(μ,σ²) | μ | σ² |
| Exponential | Exp(λ) | 1/λ | 1/λ² |

| Math | Code (distkit / numpy) |
|---|---|
| λ | `lambda_` (trailing underscore) |
| μ, σ | `mu`, `sigma` |
| `Y ~ Po(λ)` | `Poisson(lambda_=4.0)` |
| `Y ~ N(μ, σ²)` | `Normal(mu=100.0, sigma=3.0)` — takes σ, not σ² |
| E[Y] | `dist.mean()` |
| Var[Y] | `dist.variance()` |
| P(Y ≤ y) | `dist.cdf(y)` |
| n samples, seed 42 | `sample(dist, n, seed=42)` |

## Common pitfalls (and how to avoid them)

![Two boxes that do not fit: the classic sigma-versus-sigma-squared mix-up](ASSETS:cartoon-sigma-mixup.png)

* **Treating μ and σ as dimensionless.** "100 ± 3" means nothing without units; write grams, milliseconds, alerts per hour.
* **Passing σ² where σ is expected.** Notation says `N(μ, σ²)`; code says `sigma=`. One wrong argument silently triples the spread at σ = 3.
* **Reporting the mean of a skewed distribution as "typical".** For right-skewed data the mean sits above most of the mass; quote the median beside it.
* **Forgetting equidispersion.** If your count data shows variance ≫ mean, Poisson is the wrong model — reach for Negative Binomial.
* **Using the Normal for strictly positive, right-skewed data.** Latencies, incomes, particle sizes: fit Lognormal, Gamma, or Weibull, or log-transform first.
* **Confusing "probability zero" with "impossible".** For continuous variables every exact value has probability zero; impossible means the value is outside the support.
* **Dropping the differential in substitution.** Forgetting `dt = dy/(σ√2)` is the number-one source of off-by-σ errors in hand derivations.
* **Assuming independence without checking.** `Var[X + Y] = Var[X] + Var[Y]` needs it; correlated alerts break it, and pooled variance estimates with it.
* **Confusing Exponential with Poisson.** Poisson counts events in an interval; Exponential measures the gap *between* events. Same process, different questions.

## Glossary

| Term | Definition |
|---|---|
| Bernoulli | one yes/no trial; `E[Y] = p`, `Var[Y] = p(1−p)` |
| Binomial | number of successes in n independent Bernoulli trials |
| CDF | `F(y) = P(Y ≤ y)`; universal for discrete and continuous |
| Central Limit Theorem | sample mean of n i.i.d. variables ≈ `N(μ, σ²/n)` for large n |
| Equidispersion | `Var[Y] = E[Y]`; unique to Poisson among common count laws |
| Expected value | long-run average; linear even without independence |
| Gaussian integral | `∫ e^(−t²) dt` over the real line equals √π |
| Hazard | event rate per unit time *given* survival to time t |
| Law of Large Numbers | sample mean converges to `E[Y]` as n grows |
| MGF | `M(s) = E[e^{sY}]`; k-th derivative at 0 gives the k-th moment |
| Overdispersion | observed variance exceeding the model's variance |
| PMF / PDF | shape of a discrete / continuous distribution |
| Standard deviation | √(Var); spread in original units |
| Z-score | `z = (y − μ)/σ`; distance from the mean in standard deviations |

> [!KEY]
> **The reference shelf, in one panel.** The variance identity rests on linearity of expectation, which needs no independence — that is why it is universal. The MGF route (`exp(μs + σ²s²/2)` for Normal, `exp(λ(e^s − 1))` for Poisson) reaches both moment pairs with two derivatives. The Poisson is the large-n, small-p limit of the Binomial. The CLT makes the Normal the default for averages. And the pitfalls list is not decoration: every entry corresponds to a bug that has shipped in real systems.
