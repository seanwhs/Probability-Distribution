# Part 4 — The Normal Distribution

The Normal (Gaussian) distribution is the most recognised shape in statistics — and the most over-applied. This part derives its two moments from scratch, shows exactly where its famous 68–95–99.7 rule comes from, states the Central Limit Theorem that makes it the default for averages, and draws the line where it should *not* be used.

## The density and its parameters

A Normal random variable `Y ~ N(μ, σ²)` has PDF:

$$f(y) = \frac{1}{\sigma \sqrt{2\pi}}\,\exp\left(-\frac{(y-\mu)^{2}}{2\sigma^{2}}\right)$$

The curve is symmetric about μ and bell-shaped; μ moves the centre, σ stretches or squeezes the spread. The constant `1/(σ√(2π))` is not decoration — it is exactly the factor that makes the total area equal 1, which the Gaussian integral from Part 3 guarantees.

One notational trap deserves its own paragraph. In *notation*, `N(μ, σ²)` takes the variance as the second argument. In *code*, `Normal(mu, sigma)` — like `numpy.random.normal` and `scipy.stats.norm` — takes the standard deviation. Passing σ² where σ is expected silently widens your model by a factor of σ. If your "100 ± 9 grams" data suddenly looks like "100 ± 3 grams" in someone else's notebook, this is why. `distkit` deliberately names the parameter `sigma` so the call site can never be ambiguous.

> [!FOUR]
> **The Normal distribution.** *What:* the symmetric bell-shaped law of a continuous measurement, described by a centre μ and a spread σ. *Why:* the Central Limit Theorem makes it the default model for sums and averages of many small independent effects — and the reference distribution for every "how unusual is this value?" question. *When:* symmetric, unbounded quantities and large-sample averages; do not use it for strictly positive, right-skewed data (latencies, incomes, particle sizes) — transform first or fit Gamma/Lognormal instead. *How:* standardise with `z = (y − μ)/σ`, then every Normal question reduces to one table: about 68% of mass lies within 1σ, 95% within 2σ, 99.7% within 3σ.

## Standardising: one table answers every Normal question

![The bell curve as a mountain: the peak at mu, the slopes measured in sigma](ASSETS:cartoon-bell-mountain.png)

Subtract the mean and divide by the standard deviation, and any Normal becomes the **standard Normal** `Z ~ N(0, 1)`:

$$Z = \frac{Y - \mu}{\sigma}$$

The z-score counts standard deviations above or below the mean: z = 2 means "two σ above average", z = −1.667 means "1.667 σ below". Because every Normal is a rescaled copy of the same curve, a single table (or `Normal.cdf` in `distkit`) answers every question about every Normal.

![The standard Normal curve with the 68-95-99.7 bands](ASSETS:normal-bell-6895.png)

## Deriving E[Y] = μ, step by step

**Step 1 — write the definition** as an integral over the whole line:

$$E[Y] = \int_{-\infty}^{\infty} y\, f(y)\, dy = \int_{-\infty}^{\infty} y\;\frac{1}{\sigma\sqrt{2\pi}}\, \exp\left(-\frac{(y-\mu)^{2}}{2\sigma^{2}}\right) dy$$

**Step 2 — substitute** `t = (y − μ)/(σ√2)`, so `y = μ + σ√2·t` and `dy = σ√2·dt`. The exponential becomes `e^(−t²)`, the constant `1/(σ√(2π))·σ√2` becomes `1/√π`, and the integral reads:

$$E[Y] = \frac{1}{\sqrt{\pi}} \int_{-\infty}^{\infty} (\mu + \sigma\sqrt{2}\;t)\; e^{-t^{2}}\, dt$$

**Step 3 — split by linearity** into a μ-term and a t-term. The μ-term is μ times `(1/√π)·√π = μ` by the Gaussian integral. The t-term contains `t·e^(−t²)`, an **odd** function integrated over a symmetric interval — every positive area is cancelled by its mirror image, so it is exactly 0 (this is integral 2 from Part 3).

**Conclusion: E[Y] = μ.** The mean equals the location parameter precisely because the bell is symmetric — its centre of mass sits at its peak.

## Deriving Var[Y] = σ², step by step

**Step 1 — use the variance identity**, `Var[Y] = E[Y²] − (E[Y])² = E[Y²] − μ²`, so only the second moment needs computing. With the same substitution:

$$E[Y^{2}] = \frac{1}{\sqrt{\pi}} \int_{-\infty}^{\infty} (\mu + \sigma\sqrt{2}\,t)^{2}\, e^{-t^{2}}\, dt$$

**Step 2 — expand the square** into three pieces: `μ² + 2μσ√2·t + 2σ²t²`. Integrating piece by piece:

* The `μ²` term: μ² times the Gaussian integral `√π` — contributes `μ²·√π`.
* The middle term: odd integrand, symmetric interval — contributes 0.
* The `2σ²t²` term: needs `∫ t²·e^(−t²) dt = √π/2` (integration by parts, toolkit item 3) — contributes `2σ²·(√π/2) = σ²·√π`.

**Step 3 — assemble.**

$$E[Y^{2}] = \frac{1}{\sqrt{\pi}}\left(\mu^{2}\sqrt{\pi} + 0 + \sigma^{2}\sqrt{\pi}\right) = \mu^{2} + \sigma^{2}$$

**Step 4 — subtract the mean squared:**

$$Var[Y] = (\mu^{2} + \sigma^{2}) - \mu^{2} = \sigma^{2}$$

**Conclusion: Var[Y] = σ².** The σ² written in the density's exponent really is the variance — the parameter, the spread, and the second central moment are one and the same number. Three lines, three integrals: √π, 0, √π/2. The whole derivation is Part 3 applied carefully.

## Worked numerical example: the rice factory

A filling line produces bags whose weights are `Y ~ N(μ = 100 g, σ² = 9)` — so σ = 3 g. All values below are exact (verify with `distkit.Normal(100, 3)`):

* **The everyday range.** 68% of bags weigh between 97 g and 103 g; 95% between 94 g and 106 g; 99.7% between 91 g and 109 g.
* **The underweight risk.** What fraction weighs below 95 g? Standardise: `z = (95 − 100)/3 = −1.667`. From the CDF: `P(Z ≤ −1.667) = 0.0478` — about 4.8% of bags, or roughly one in twenty-one.
* **The overload risk.** `P(Y > 106) = 0.0228`, so the same one-in-forty-four logic applies at the top of the line. If the label promises "at least 95 g", the 4.78% underweight rate is a compliance headline, and the fix is moving μ up or σ down — the distribution tells you the trade.

```python
# From distkit: the factory example in four lines.
from distkit import Normal

bag = Normal(100, 3)
print(round(bag.cdf(95), 4))                  # 0.0478  underweight rate
print(round(bag.cdf(106) - bag.cdf(94), 4))   # 0.9545  within 2 sigma
print(round(bag.cdf(103) - bag.cdf(97), 4))   # 0.6827  within 1 sigma
```

## The Central Limit Theorem

The reason the Normal is everywhere is a theorem. If `X1, X2, ..., Xn` are independent, identically distributed variables with mean μ and variance σ² — from *any* distribution — then for large n the sample mean is approximately Normal:

$$\bar{X} \;\approx\; N\!\left(\mu,\; \frac{\sigma^{2}}{n}\right)$$

Two things happen at once: the *centre* stays at μ, but the *spread* shrinks like 1/√n — averaging 30 values divides the variance by 30. That is why larger samples mean tighter conclusions, and why the shrinking is slower than intuition suggests (four times the data buys only half the width).

The figure shows the theorem doing its work on a deliberately un-Normal population — an exponential with mean 1, aggressively right-skewed. With n = 2 the means are still skewed; with n = 30 the histogram of means is all but indistinguishable from the Normal overlay.

![CLT in action: skewed population, means at n=2, means at n=30](ASSETS:clt-demo.png)

> [!WARNING]
> The CLT does **not** say "everything is Normal". It says *averages and sums of many independent contributions* are approximately Normal. A single Poisson sample is a skewed count; the average of many Poisson samples is Normal-ish. Individual heavy-tailed measurements (latencies with spikes) stay skewed no matter how many you collect — the theorem licenses confidence about means, never about the raw data.

## Poisson vs Normal — when each wins

The two headline distributions meet in a limit: as λ grows, the Poisson PMF's hump widens and its skew fades, and the shape converges to a Normal with mean λ and variance λ. Rule of thumb for *computations* on large counts (λ ≳ 25, with care): `Po(λ) ≈ N(λ, λ)`. The figure overlays the two at λ = 25 — the maximum gap between bar and curve is under 0.004.

![Poisson(25) PMF vs Normal(25, 25) density](ASSETS:poisson-vs-normal.png)

| Question | Distribution | Why |
|---|---|---|
| How many requests in the next second? | Poisson | counts in an interval |
| How long until the next request? | Exponential | continuous time between events |
| Average request count over 1,000 seconds? | Normal (approx) | CLT: sample mean of Poisson counts |
| Total data transferred in an hour? | Normal (approx) | sum of many small transfers |
| Defective items in a batch of 50? | Binomial (or Poisson) | fixed trials, two outcomes each |

The pattern is worth memorising: *counts* call for Poisson, *waiting times* for Exponential, *averages and sums* for Normal. Appendix A widens this into a full decision map.

> [!KEY]
> **Normal, in one panel.** The density is `1/(σ√(2π)) · exp(−(y−μ)²/2σ²)`; substitution `t = (y−μ)/(σ√2)` reduces every integral to the Gaussian toolkit, giving `E[Y] = μ` (odd term cancels) and `Var[Y] = σ²` (by parts gives √π/2). Standardisation `z = (y−μ)/σ` unlocks one table for all Normals and the 68–95–99.7 fingerprint. The CLT makes the Normal the default for averages — spread shrinking like σ/√n — but skewed, positive-only raw data still needs Gamma or Lognormal, and notation's σ² is code's σ.
