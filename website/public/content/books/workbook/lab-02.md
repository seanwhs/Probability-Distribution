# Lab 2 — Random Variables by Hand

## Goals

1. Move a small distribution through the full pipeline: PMF → CDF → E → Var → σ.
2. Derive the Bernoulli moments yourself and check them in code.
3. Re-answer the Lab 0 baseline task with your own arithmetic.

## Warm-up: the four-function pipeline

A discrete random variable Y takes values 0, 1, 2, 3 with probabilities 0.1, 0.3, 0.4, 0.2. By hand:

1. Verify the PMF sums to 1.
2. Build the CDF as a table: F(0), F(1), F(2), F(3).
3. Compute `E[Y]` (definition form), `E[Y²]`, then `Var[Y] = E[Y²] − (E[Y])²` and `σ`.
4. Compute `P(1 ≤ Y ≤ 2)` two ways — from the PMF directly, and as `F(2) − F(0)` — and check they agree.

## Core exercise: Bernoulli moments, derived not memorised

1. Write the PMF of `Y ~ Bern(0.3)` as a two-row table.
2. Derive `E[Y]` from the definition. Why is it obvious once written?
3. Compute `E[Y²]` — and explain in one sentence why squaring changed nothing.
4. Derive `Var[Y] = p(1 − p)` and evaluate at p = 0.3, 0.5, 0.99.
5. Sketch (roughly, on paper) `Var` against p for p in [0, 1], and mark where the curve peaks.

Then verify all of it in one line of code:

```python
from distkit import Bernoulli
b = Bernoulli(0.3)
print(b.pmf(0), b.pmf(1), b.mean(), b.variance())
```

## Revisit the Lab 0 baseline

A coin with p = 0.3 flipped 10 times. Compute `E[heads] = np` exactly. For "7 or more heads", either sum seven binomial terms by hand (tedious but honest) or let scipy do it once you have committed to your own estimate first:

```python
from scipy import stats
print(stats.binom.sf(6, 10, 0.3))   # P(heads >= 7)
```

Compare with your Lab 0 guess. If you guessed "20%", you are in good company — the true value is 1.6%, and the overestimate is exactly the intuition error the Binomial fixes. *(Values in Answer Keys, Lab 2.)*

## Debugging challenge: the unweighted mean

A teammate computes the expected value of the Lab 2 PMF and gets a surprising 1.5:

```python
ys = [0, 1, 2, 3]
ps = [0.1, 0.3, 0.4, 0.2]

print(sum(ys) / len(ys))                       # 1.5  <- claimed: "the mean"
print(sum(y * p for y, p in zip(ys, ps)))      # the real mean, printed for contrast
```

Two questions. (a) What does the first line actually compute, and why is that *not* the expected value of Y? (b) The teammate then computes a variance of 1.45 using `E[Y^2] - (claimed mean)^2` — show the arithmetic, name the error, and give the one-word principle (hint: every value must be weighted by its probability). State the correct variance to two decimals for the answer key check.

## Checklist

- [ ] Pipeline done by hand for the four-value PMF
- [ ] Bernoulli variance curve sketched with the peak marked
- [ ] Baseline task re-answered; the gap vs Lab 0 recorded in notes
- [ ] Broken lines named correctly

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| E and Var computed from definitions | | | | |
| CDF ↔ PMF conversions fluent | | | | |
| Can explain why `E[Y²] = E[Y]` for Bernoulli | | | | |
