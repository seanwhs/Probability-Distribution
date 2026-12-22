# Appendix A — Broader Families & Decision Guide

The main course focuses on Poisson and Normal because they dominate engineering practice. This appendix situates the neighbouring families so you can choose correctly when the two headline laws do not fit — and gives you a repeatable procedure for choosing at all.

## Discrete families at a glance

![Bernoulli, Binomial, Geometric, and Negative Binomial PMFs](ASSETS:discrete-families.png)

| Distribution | PMF idea | Mean | When to use |
|---|---|---|---|
| Bernoulli(p) | one trial, success with probability p | p | a single yes/no outcome |
| Binomial(n,p) | n independent Bernoulli trials | np | fixed number of trials |
| Geometric(p) | trials until the first success | 1/p | waiting for the first yes |
| Negative Binomial(r,p) | trials until the r-th success | r/p | waiting for r yeses; overdispersed counts |
| Poisson(λ) | events in a fixed interval | λ | independent rare events per interval |

Two family relationships carry most of the understanding. The Binomial *is* a sum of Bernoulli variables (which is why its mean is np by linearity). The Poisson is the Binomial's rare-event limit (Part 6), and the Negative Binomial is the go-to upgrade when your counts are more clumpy than Poisson allows.

## Continuous families at a glance

| Distribution | Density idea | Mean | When to use |
|---|---|---|---|
| Uniform(a,b) | flat on [a, b] | (a+b)/2 | every value equally plausible; rounding error |
| Exponential(λ) | waiting time with constant hazard | 1/λ | gaps between Poisson events |
| Gamma(shape, rate) | sum of exponential waits | shape/rate | waiting for several stages |
| Weibull(shape k) | hazard rising or falling with age | (no simple form) | reliability: wear-out (k>1) or burn-in (k<1) |
| Beta(α, β) | distribution living on [0, 1] | α/(α+β) | uncertainty about a probability |
| Normal(μ, σ²) | symmetric bell | μ | measurements, averages (CLT) |
| Lognormal | log of the variable is Normal | e^(μ+σ²/2) | positive, right-skewed data |

![Exponential densities and the hazard contrast with a Weibull](ASSETS:exponential-hazard.png)

The Exponential earns its constant hazard honestly: it is the only continuous distribution whose *memorylessness* matches the Geometric's in the discrete world — `P(T > s + t | T > s) = P(T > t)` — which is precisely why it pairs with the Poisson process as the inter-arrival time law.

![Mean ≈ variance (Poisson) vs variance far above the mean (Negative Binomial)](ASSETS:overdispersion.png)

## The decision checklist

Work these six questions in order, and let the answers fall where they may:

1. **Discrete or continuous?** Counts and yes/no results are discrete (sum); measurements, times, and money are continuous (integrate).
2. **Count, wait, success, or measurement?** Counts → Poisson family; waits → Geometric/Exponential/Gamma; successes in fixed trials → Binomial; measurements → Normal family.
3. **Fixed trials or a fixed interval?** n known in advance → Binomial; interval known, count unknown → Poisson.
4. **Is the rate stable? Are the trials independent?** Bursts, trends, and triggering break Poisson; check variance against mean.
5. **What do the histogram and QQ plot say?** Symmetric bell → Normal; right-skewed positive → Gamma/Lognormal; clumpy counts → Negative Binomial.
6. **Mean ≈ variance?** Yes → Poisson plausible. Variance well above → overdispersion; well below → consider Binomial.

![A decision map for choosing a distribution](ASSETS:decision-flow.png)

![QQ plots: a Normal-looking latency sample vs a right-skewed one](ASSETS:qq-plot-demo.png)

> [!WARNING]
> Always plot first. The most expensive probability errors are wrong-model errors, not arithmetic slips: a perfectly correct Normal computation on Gamma-shaped data is confidently, precisely wrong.

## A one-paragraph model card, for the work you do after this book

For every distribution you adopt in a real system, write five lines next to the code: what physical process the variable measures; which family you chose and which check (variance ratio, QQ plot) justified it; the fitted parameters and their estimation dates; the tail risk you care about (`P(Y > threshold)` values at your operating thresholds); and the earliest signal that would tell you the model has drifted (variance ratio leaving its band, p95 crossing an SLO). One page of this discipline converts "trust me, it's Poisson" into an auditable claim — and it is exactly the worksheet the companion workbook walks you through.
