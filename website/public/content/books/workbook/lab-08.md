# Lab 8 — Choosing a Distribution: The Model Card

## Goals

1. Diagnose overdispersion from a real-shaped dataset.
2. Walk the book's decision checklist end to end on evidence.
3. Produce a model card — the artefact that survives review.

## The dataset

![Trying to force skewed data into a Normal-shaped box: the wrong-model error](ASSETS:cartoon-wrong-shoe.png)

Thirty days of alert counts (simulated, seed 2026 — regenerate exactly with the code below):

```python
import numpy as np
from scipy import stats
nb = stats.nbinom(1.8, 1.8 / (1.8 + 6.4))
days = nb.rvs(30, random_state=np.random.default_rng(2026))
print(list(map(int, days)))
```

You should get: `2, 6, 5, 4, 10, 7, 3, 6, 2, 5, 2, 16, 8, 2, 3, 9, 8, 14, 7, 10, 3, 2, 25, 1, 18, 10, 21, 5, 6, 1`.

## Core exercise

1. **Plot first.** Histogram with integer bins. Describe the shape in one sentence (which values recur, how long the right tail is).
2. **Moments.** Compute mean and variance. Fill the variance ratio (variance ÷ mean).
3. **Diagnose.** Poisson predicts ratio ≈ 1. What does your ratio say? Which family does Appendix A route you to? (The contrast below is the diagnostic picture: equidispersed counts vs overdispersed ones.)

![Mean ≈ variance (Poisson) vs variance far above the mean (Negative Binomial)](ASSETS:overdispersion.png)
4. **Compare fits.** Fit `Poisson(mean)` and a Negative Binomial with the data's moments; compute `P(day ≥ 15)` under both. The gap between those two tail probabilities *is* the cost of the wrong model. (The book's decision map below is the route you just walked.)

![The decision map for choosing a distribution](ASSETS:decision-flow.png)
5. **Simulate the decision.** Under each fitted model, simulate 10,000 days and record the 95th percentile of daily load. A capacity set from the Poisson model vs the NegBin model differs — by how much?

## Debugging challenge: the equidispersion assumption

A teammate fits `Poisson(mean = 7.37)` to this dataset and reports `P(day ≥ 15) = 0.0088`, concluding escalation is a non-issue. Using your variance ratio, show that a Negative Binomial matched to the same mean and the empirical variance puts that same tail near 0.117 — more than **ten times** higher. Where does the Poisson argument break — in the arithmetic of the tail, or in the modelling step that chose Poisson? Answer in two sentences, then compute both tails with scipy (`stats.poisson.sf(14, 7.3667)` and `stats.nbinom.sf(14, r, p)` with `r = mean²/(var − mean)` and `p = r/(r + mean)`).

## Worksheet: the model card

| Field | Your entry |
|---|---|
| Variable and units | |
| Plot verdict (shape, tail) | |
| Mean / variance / ratio | |
| Chosen family, and the check that justifies it | |
| Fitted parameters | |
| Tail risk at the operating threshold | |
| Drift signal to monitor (metric + threshold) | |
| Revisit date | |

## Checklist

- [ ] Dataset regenerated exactly from the seed
- [ ] Histogram drawn before any model was chosen
- [ ] Both tail probabilities computed and compared
- [ ] Model card complete enough to hand to a reviewer

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Overdispersion diagnosis | | | | |
| Decision checklist applied in order | | | | |
| Model card quality | | | | |
