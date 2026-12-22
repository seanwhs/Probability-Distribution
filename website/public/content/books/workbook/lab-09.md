# Lab 9 — Capstone: A 30-Day Count Study

## Goals

1. Run the book's full playbook — plot, moments, fit, simulate, decide — on one dataset.
2. Produce a one-page decision memo with priced risks.
3. Close the loop: re-answer the Lab 0 baseline and re-score the rubric.

## The study

Use the Lab 8 dataset (30 days of alert counts, seed 2026) or your own collected counts — the steps are identical. Execute all five stages of the book's capstone:

1. **Plot.** Time series and histogram, integer bins.
2. **Moments.** Mean, variance, ratio. Verdict on equidispersion.
3. **Fit and check.** Fit both candidate families (Poisson at the mean; Negative Binomial at mean and variance). Compare observed vs expected frequencies per count value and the `P(day ≥ 15)` tail.
4. **Simulate.** 10,000 synthetic days under the *chosen* model; record P90, P95, P99 of daily volume.
5. **Decide.** Write the memo (worksheet below). Every claim cites a number from stages 1–4.

```python
import numpy as np
days = np.array([2,6,5,4,10,7,3,6,2,5,2,16,8,2,3,9,8,14,7,10,3,2,25,1,18,10,21,5,6,1])
lam = days.mean()
rng = np.random.default_rng(2026)
sim = rng.poisson(lam, size=10_000)
for q in (0.90, 0.95, 0.99):
    print(q, np.quantile(sim, q))
```

## The memo worksheet

| Section | Your entry (one to three sentences each) |
|---|---|
| What the data is and how it was collected | |
| Shape and moments; which family fits and why | |
| The tail table (P90 / P95 / P99) | |
| Recommended capacity and its priced risk | |
| What would change the recommendation (drift signal) | |

## Debugging challenge: the percentile that moved

A teammate's memo claims "P95 of daily volume is 12" but your run reports 11 at the same nominal model. Both used `rng.poisson(lam, 10_000)`. Diagnose the two most likely causes (a different λ because their mean came from a subset of days, and a different generator state because the rng was shared), then make your own run bulletproof: draw λ from the full array, construct the rng inline with the seed on the same line, and assert the P95 in the code (`assert np.quantile(sim, 0.95) == 12`).

## Close the loop

1. Re-answer the Lab 0 baseline (10 flips, p = 0.3): expected heads and the "7 or more" probability, now by computation rather than guess.
2. Re-score yourself on every lab's rubric rows. Any row still at 0 or 1 is your revision list.
3. Write three sentences in `notes.md`: the most useful idea of the course, the most surprising number, and what you will compute differently at work tomorrow.

## Checklist

- [ ] All five stages executed in order, plot first
- [ ] Memo cites only numbers you computed
- [ ] Percentile discrepancy diagnosed and pinned by an assertion
- [ ] Baseline re-answered and rubric re-scored

## Self-assessment (final)

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| End-to-end study without the answer key | | | | |
| Memo quality (reviewer-ready) | | | | |
| Honest rubric delta vs Lab 0 | | | | |
