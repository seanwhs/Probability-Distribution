# Part 1 — Foundations of Probability

This part installs the vocabulary that every later part uses. There is no code yet — the goal is to make the words and the symbols second nature, because every formula you will ever meet in this course is built from exactly six ideas: random variable, PMF, PDF, CDF, expected value, and variance.

## What is a random variable?

![Two robots flipping a coin and tallying results: randomness in, numbers out](ASSETS:cartoon-coin-lab.png)

A random variable is a rule that attaches a number to each possible outcome of a random process. The randomness lives in the process; the variable is the bridge from "an outcome happened" to "here is a number we can do math with".

Suppose we flip three coins. The raw outcome is a triple like (H, T, H). Define Y as the number of heads. Then Y maps (H, T, H) to 2, (T, T, T) to 0, and so on. Y is the random variable; the possible values of Y are {0, 1, 2, 3}.

Two details are worth slowing down for. First, the outcome space behind Y can be messy (eight triples, or infinitely many arrival times) while Y itself is tidy (just a number). Second, the word "variable" is a slight misnomer: Y is really a *function*. Once the coin lands, the "randomness" is over; Y just reports the result as a number.

> [!FOUR]
> **Random variable.** *What:* a function that turns each outcome of a random process into a number. *Why:* numbers are what formulas, code, and decisions operate on — without the bridge, "a flip happened" cannot enter a calculation. *When:* as soon as you care about a quantity produced by chance (a count, a time, a weight); skip the formality only when the outcome already is a number. *How:* name the outcome space, define the mapping, list the possible values — for example, three coins mapped by "count the heads" gives {0, 1, 2, 3}.

## Two big families: discrete and continuous

A random variable is **discrete** if its possible values can be listed (even if the list is infinitely long: 0, 1, 2, …). Examples: number of heads in three flips, number of customers arriving in an hour, the face of a die.

A random variable is **continuous** if its possible values form an interval. Examples: the exact height of a randomly chosen person, the exact time a request takes, measurement noise on a sensor.

The distinction decides which tools you use. Discrete variables use bars and **sums**; continuous variables use a smooth curve and **integrals**. A useful one-line test: if the question is "how many?", the variable is discrete; if it is "how much?", it is continuous. Poisson (Part 2) is discrete; Normal (Part 4) is continuous.

![CDF of a discrete variable (staircase) vs a continuous variable (smooth curve)](ASSETS:cdf-comparison.png)

> [!FOUR]
> **Discrete vs continuous.** *What:* two families of random variables — countable possible values versus an interval of values. *Why:* sums for probabilities and expectations in the discrete world become integrals in the continuous world; using the wrong tool produces nonsense like "P(Y = 1.7 customers)". *When:* "how many" questions (counts, successes, defects) are discrete; "how much/how long" questions (weights, times, errors) are continuous. *How:* list the possible values; if you can write them with commas, sum the PMF; if they fill an interval, integrate the PDF.

## PMF and PDF — the shape of randomness

For a discrete random variable Y, the **Probability Mass Function** (PMF) assigns a probability to each possible value:

$$p(y) = P(Y = y)$$

It must satisfy two rules: `p(y) ≥ 0` for every y, and the sum of `p(y)` over all y equals 1. Think of it as a bag of probabilities distributed across the possible values — every value gets a non-negative slice, and the slices use up the whole bag.

For a continuous random variable, `P(Y = y) = 0` for every individual y — a single point has zero width, hence zero area. Instead we use a **Probability Density Function** (PDF) `f(y)`, and probabilities come from areas under the curve:

$$P(a \leq Y \leq b) = \int_{a}^{b} f(y)\, dy$$

The PDF must satisfy `f(y) ≥ 0` everywhere and integrate to 1 over the whole line. Densities themselves may exceed 1 — only areas must stay between 0 and 1.

Both families share the **Cumulative Distribution Function** (CDF):

$$F(y) = P(Y \leq y)$$

For discrete Y it is a staircase; for continuous Y it is a smooth increasing curve from 0 to 1. One identity does most of the practical work in either world:

$$P(a < Y \leq b) = F(b) - F(a)$$

> [!FOUR]
> **PMF, PDF, CDF.** *What:* the PMF (discrete) gives the probability of exact values; the PDF (continuous) gives a density whose *area* is probability; the CDF gives the accumulated probability up to a value, for both families. *Why:* these three functions are the complete description of a distribution — every question ("how likely is a quiet hour?") is one lookup away. *When:* PMF for listed values, PDF for intervals of values, CDF whenever the question contains "at most", "within", or "between". *How:* for the alert model Po(4): `p(0) = 0.0183` is the PMF at 0; `P(Y ≤ 8) = 0.9786` is the CDF at 8; `P(Y > 8) = 1 − 0.9786 = 0.0214` is the tail beyond it.

## Expected value — the long-run average

The expected value of a discrete random variable Y is the sum, over all possible values, of the value times its probability — a probability-weighted average:

$$E[Y] = \sum_{y} y \cdot p(y)$$

For a continuous Y with PDF f, the sum becomes an integral, `E[Y] = ∫ y·f(y) dy`. In words: weight each outcome by how often it happens, add them up, and that is the number the *average of many runs* converges to. That is why E[Y] is called the long-run average — and why the sample mean of a million draws lands on it to several decimal places in Part 5.

The single most-used property is **linearity**: for any two random variables X and Y — *independent or not* — and any constants a and b:

$$E[aX + bY] = a\,E[X] + b\,E[Y]$$

No independence requirement. This is proved in Part 6 and used silently everywhere; it is the reason a variance derivation can shuffle expectations around without checking anything.

> [!FOUR]
> **Expected value.** *What:* the probability-weighted average of a random variable; the number the long-run sample mean converges to. *Why:* it is the "centre of mass" every model is anchored on — SLAs, budgets, and staffing plans all quote means. *When:* use it for additive questions (totals, averages, costs); prefer the median when a distribution is heavily skewed and you need a "typical" value. *How:* multiply each value by its probability and add: for one coin flip with p = 0.3, `E[Y] = 0·0.7 + 1·0.3 = 0.3`; combine variables with linearity, no independence check needed.

## Variance — how spread out the values are

Two distributions can share a mean and still behave completely differently — one hugging the centre, one flung out into the tails. **Variance** measures that spread. The natural first idea is the average distance from the mean, but signed distances cancel (values above and below balance out), so we square the deviations before averaging:

$$Var[Y] = E[(Y - \mu)^{2}]$$

This definition is intuitive but awkward to compute directly, because it nests an expectation inside a square. The **computational form** is the workhorse of this entire course:

$$Var[Y] = E[Y^{2}] - (E[Y])^{2}$$

"Compute the expected square, subtract the square of the expected value, done." The identity is proved in Part 6, and both big derivations of this book (Poisson in Part 2, Normal in Part 4) run on it. Variance lives in squared units (grams², ms²); the **standard deviation** σ = √(Var) returns to the original units and is what you quote to humans.

> [!FOUR]
> **Variance.** *What:* the average squared distance from the mean; its square root, the standard deviation, is the typical distance in original units. *Why:* risk lives in the spread, not the mean — two alert queues with the same average can have wildly different overload frequencies. *When:* compare variability, size safety margins, build prediction intervals; use it always *after* checking the mean. *How:* compute `E[Y²]`, subtract `(E[Y])²` — for one coin flip with p = 0.3: `E[Y²] = 0.3`, so `Var = 0.3 − 0.09 = 0.21`; rescaling a variable by a multiplies the variance by a².

## A worked example: the Bernoulli distribution

A single trial with two outcomes — success with probability p, failure with probability 1 − p. Let Y = 1 on success and Y = 0 on failure. This is `Y ~ Bern(p)`, the smallest complete distribution in existence and the atom that larger ones are built from.

The PMF is `p(0) = 1 − p` and `p(1) = p`. The expected value follows in one line, because the only values are 0 and 1:

$$E[Y] = 0 \cdot (1 - p) + 1 \cdot p = p$$

For variance we need `E[Y²]` first. Since `0² = 0` and `1² = 1`, squaring does nothing, so `E[Y²] = E[Y] = p`. Then the computational form gives:

$$Var[Y] = E[Y^{2}] - (E[Y])^{2} = p - p^{2} = p(1 - p)$$

Read the shape of that result: the variance is largest at p = 0.5 (maximum uncertainty) and falls to 0 as p approaches 0 or 1 (outcomes become certain). If a formula's shape matches the phenomenon, you are probably on the right track.

![Four discrete families: Bernoulli, Binomial, Geometric, Negative Binomial](ASSETS:discrete-families.png)

## A peek at the discrete neighbourhood

| Distribution | Notation | E[Y] | Var[Y] | Example use |
|---|---|---|---|---|
| Bernoulli | Bern(p) | p | p(1−p) | one yes/no trial |
| Binomial | B(n,p) | np | np(1−p) | heads in n coin flips |
| Geometric | Geom(p) | 1/p | (1−p)/p² | trials until first success |
| Negative Binomial | NB(r,p) | r/p | r(1−p)/p² | trials until r-th success; overdispersed counts |
| Poisson | Po(λ) | λ | λ | events per interval |

Two rows deserve a flag. Poisson is the only one whose mean equals its variance — the *equidispersion* property we prove in Part 2 and use diagnostically in Appendix A. And the Binomial row already hints at the Poisson: when n is large and p is small, `B(n, p)` behaves like `Po(np)` — the "law of rare events" made precise in Part 6.

> [!KEY]
> **Foundations, in one panel.** A random variable turns a random outcome into a number. Discrete variables answer "how many" and are described by a PMF you *sum*; continuous variables answer "how much" and are described by a PDF you *integrate*. The CDF accumulates probability and answers every "at most / between" question via `F(b) − F(a)`. `E[Y]` is the long-run average and is linear, with no independence required. `Var[Y] = E[Y²] − (E[Y])²` is the computational form that powers every later derivation. Master these six objects and nothing in this book is magic again.
