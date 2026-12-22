# Part 2 — The Poisson Distribution

This part develops the Poisson distribution fully — what it is for, where its formula comes from, and why its mean and variance are both exactly λ. By the end you will have seen, line by line, why a Poisson random variable has that famous property called *equidispersion*, and you will have checked it against a million simulated samples.

## What the Poisson distribution is for

![Arrivals come in bursts: some hours quiet, some hours swamped](ASSETS:cartoon-poisson-mail.png)

The Poisson distribution models the number of times an event happens in a fixed interval of time, space, or distance — when events happen independently at a constant average rate. Engineering questions that fit the shape:

* How many HTTP requests will hit this server in the next second?
* How many security alerts land in the SOC queue per hour?
* How many typos per page, defects per batch, cosmic-ray bit-flips per hour of flight?

Formally, we write `Y ~ Po(λ)` and say Y is Poisson with rate λ, where λ is the average number of events per interval.

> [!FOUR]
> **The Poisson distribution.** *What:* the distribution of a count of independent events in a fixed interval, described by one parameter, the rate λ. *Why:* it converts a measured average rate into a complete risk profile — the probability of a quiet hour, a normal hour, or a disastrous one — which averages alone cannot give. *When:* events are independent, the rate is constant across the interval, and two events never coincide exactly; do not use it when events cluster or trigger one another (variance then exceeds the mean — switch to Negative Binomial or a queueing model). *How:* estimate λ from history (alerts per hour), then read any probability off the PMF `P(Y = y) = e^(−λ)·λ^y / y!` — for example, with λ = 4 the chance of a completely quiet hour is `e^(−4) ≈ 0.0183`, about once per 55 hours.

## The Poisson PMF

For `Y ~ Po(λ)`, the probability of observing exactly y events is:

$$P(Y = y) = e^{-\lambda}\,\frac{\lambda^{y}}{y!}, \qquad y = 0, 1, 2, \dots$$

Read it out loud: "e to the minus lambda, times lambda to the power y, divided by y factorial". Three ingredients, each earning its place:

* `λ^y` grows with y — more events are possible, and the numerator rewards them.
* `y!` grows much faster — each additional event needs y cooperating coincidences, so probabilities fall off steeply on the right.
* `e^(−λ)` is the normalising constant that makes all the probabilities sum to exactly 1. It is not decoration; without it the whole thing is not a probability distribution.

Where does this strange mixture come from? The Poisson is the **limit of the Binomial** as trials get many and successes get rare: take `B(n, p)` with n → ∞ and p → 0 while the product `np → λ` stays fixed. "Many independent chances, each rarely firing, for a fixed average number of firings" is exactly the picture of arrivals in an interval. The full limit argument is in Part 6; the practical version is the *law of rare events*: for n ≥ 20 and p ≤ 0.05 (more conservatively n ≥ 100 and np ≤ 10), `B(n, p) ≈ Po(np)`.

![Poisson PMFs for λ = 1, 4, 10 — the hump drifts right and widens as λ grows](ASSETS:poisson-pmfs.png)

Notice in the figure how the hump's centre moves right with λ and the whole shape widens — the widening is real, not cosmetic, and the next-but-one section pins its exact size.

## Sanity check: the PMF sums to 1

Before trusting a formula, check that it is a probability distribution at all. The key tool is the Taylor series of the exponential:

$$e^{x} = \sum_{k=0}^{\infty} \frac{x^{k}}{k!}$$

Set x = λ and pull the constant out of the sum:

$$\sum_{y=0}^{\infty} e^{-\lambda}\,\frac{\lambda^{y}}{y!} \;=\; e^{-\lambda}\,\sum_{y=0}^{\infty}\frac{\lambda^{y}}{y!} \;=\; e^{-\lambda}\cdot e^{\lambda} \;=\; 1$$

The e^(−λ) cancels exactly because it was *chosen* as the reciprocal of the sum. Keep this cancellation pattern in mind — the same move, a clever rearrangement into `e^(−λ)` times `e^(+λ)`, drives every moment derivation below. That is the whole reason the Poisson is tractable by hand.

## Deriving E[Y] = λ, step by step

The definition says the mean is `Σ y·p(y)`. Substituting the PMF:

**Step 1 — write the sum.**

$$E[Y] = \sum_{y=0}^{\infty} y\; e^{-\lambda}\,\frac{\lambda^{y}}{y!}$$

**Step 2 — drop the dead term.** The y = 0 term contains the factor y = 0, so it contributes nothing; start the sum at y = 1.

**Step 3 — simplify y/y!.** For y ≥ 1, `y/y! = y/(y·(y−1)!) = 1/(y−1)!`. This cancellation is the whole trick:

$$E[Y] = e^{-\lambda}\,\sum_{y=1}^{\infty} \frac{\lambda^{y}}{(y-1)!}$$

**Step 4 — pull one λ out.** Write `λ^y = λ · λ^(y−1)`:

$$E[Y] = \lambda\; e^{-\lambda}\,\sum_{y=1}^{\infty} \frac{\lambda^{y-1}}{(y-1)!}$$

**Step 5 — re-index.** Let k = y − 1; when y runs 1…∞, k runs 0…∞:

$$E[Y] = \lambda\; e^{-\lambda}\,\sum_{k=0}^{\infty} \frac{\lambda^{k}}{k!} = \lambda\; e^{-\lambda}\cdot e^{\lambda} = \lambda$$

**Conclusion: E[Y] = λ.** The expected count equals the rate — which is why estimating λ from an observed average ("4 alerts per hour") is legitimate: the average *is* the mean.

## Deriving Var[Y] = λ, step by step

Directly computing `E[Y²]` from the definition produces a `y²` that does not cancel cleanly. The move is to split the square:

**Step 1 — split.** Write `y² = y(y−1) + y`. Then by linearity of expectation (no independence needed):

$$E[Y^{2}] = E[Y(Y-1)] + E[Y] = E[Y(Y-1)] + \lambda$$

**Step 2 — compute the factorial product term.** In the sum for `E[Y(Y−1)]`, the terms y = 0 and y = 1 contain a zero factor, so start at y = 2; and for y ≥ 2, `y(y−1)/y! = 1/(y−2)!`:

$$E[Y(Y-1)] = e^{-\lambda}\sum_{y=2}^{\infty} \frac{\lambda^{y}}{(y-2)!} = \lambda^{2}\, e^{-\lambda} \sum_{k=0}^{\infty} \frac{\lambda^{k}}{k!} = \lambda^{2}$$

(the same pull-out-and-re-index as before, now with `λ^y = λ²·λ^(y−2)` and k = y − 2).

**Step 3 — apply the variance identity.**

$$Var[Y] = E[Y^{2}] - (E[Y])^{2} = (\lambda^{2} + \lambda) - \lambda^{2} = \lambda$$

**Conclusion: Var[Y] = λ.** Mean equals variance — *equidispersion*. Among common count distributions this is uniquely Poisson, and it is a diagnostic gift: compute the mean and variance of real count data; if the variance is much larger than the mean, the Poisson model is wrong before you have plotted anything (Appendix A shows what to use instead).

> [!WARNING]
> Equidispersion is a property of the model, not of your data. Real alert queues often show **overdispersion** (variance well above the mean) because bursts trigger bursts. Simulating Poisson data and then measuring variance ≈ mean checks your *code*; measuring your *real data* tells you whether Poisson was the right model in the first place.

## A worked numerical example: the alert queue

Alerts arrive at a SOC with λ = 4 per hour, modelled as `Y ~ Po(4)`. All numbers below are computed with `distkit` and match `scipy.stats.poisson` to machine precision.

* **A quiet hour.** `P(Y = 0) = e^(−4) ≈ 0.0183`. Quiet hours are rare: expect one roughly every 55 hours.
* **A typical hour.** `P(Y = 4) ≈ 0.1954` — the single most likely count.
* **A wild hour.** `P(Y > 8) ≈ 0.0214`. If you staff for "the average plus a bit", roughly one hour in 47 blows through your capacity.
* **A defensible capacity.** The 95th percentile is 8 alerts, since `P(Y ≤ 8) = 0.9786 ≥ 0.95`. Choosing capacity = 8 means being overwhelmed about 2% of hours — a *chosen* risk, not a surprise.

That is the whole point of a distribution: it turns "the average is 4" into a menu of risks with prices attached.

```python
# From distkit: verify the worked example in three lines.
from distkit import Poisson

p = Poisson(4.0)
print(round(p.pmf(0), 4))            # 0.0183  quiet hour
print(round(p.pmf(4), 4))            # 0.1954  typical hour
print(round(1 - p.cdf(8), 4))        # 0.0214  more than 8 alerts
```

## Verification by simulation

The derivations above are *predictions*. `distkit`'s moments service measures how close a million-sample experiment lands (full code in Part 5):

```text
distkit demo -- 1,000,000 samples per distribution, seed 42
distribution                  n     emp mean    rel err      emp var    rel err
Poisson(lambda_=4.0)  1,000,000       3.9989   2.72e-04       3.9998   4.10e-05
Normal(mu=100.0, sigma=3.0)  1,000,000      99.9973   2.70e-05       9.0061   6.82e-04
```

Both empirical moments sit within a hair of 4.0, as the theorem demands. The errors shrink roughly like 1/√n as the sample size grows — the Law of Large Numbers at work — and the figure below shows the measured convergence across a ladder of sample sizes.

![Relative error of empirical mean and variance vs sample size, against the 1/sqrt(n) guide](ASSETS:convergence.png)

> [!TIP]
> The errors are not perfectly monotone as n grows — at n = 1,000,000 the Poisson mean error (8.5e-04 in the full ladder) can be slightly worse than at n = 100,000. That is ordinary Monte Carlo noise, not a bug: convergence rates are about trends, not guarantees per step. The test suite therefore checks the *ratio* of first-to-last errors against √n, with tolerance.

## Common pitfalls with the Poisson

* **Forgetting the interval.** λ belongs to one interval: 4 per hour means 32 per 8-hour shift (rates scale linearly with interval length when the process is truly Poisson).
* **Using it for clustered counts.** If one alert often triggers five more, arrivals are not independent; variance will exceed the mean badly. Overdispersion ⇒ Negative Binomial or a queueing model.
* **Reporting the mean as if it were typical.** With λ = 4 the mean is 4, but a *median* hour has only 4 or fewer alerts and quiet hours exist. Quote tail probabilities, not just the centre.
* **Double-counting.** Counting the same event in two intervals (or counting an alert and its pages as two events) silently inflates λ.

> [!KEY]
> **Poisson, in one panel.** The PMF is `e^(−λ)·λ^y / y!`, normalised by the Taylor series of e^x. Every derivation is the same rearrangement — peel a factor, re-index, recognise `e^(+λ)`, cancel `e^(−λ)` — giving `E[Y] = λ` and `Var[Y] = λ` (equidispersion). Use Poisson for independent events at a stable rate in a fixed interval; suspect it when counts cluster, and confirm or reject it by comparing the mean and variance of real data.
