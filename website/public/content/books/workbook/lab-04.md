# Lab 4 — Integrals & the Gaussian Toolkit

## Goals

1. Execute all four calculus tools by hand on small integrals.
2. Verify each closed form numerically with scipy.
3. Reproduce the three integrals the Normal derivation needs.

## Warm-up drills

1. **Power rule.** Evaluate `∫ y² dy` on [0, 3] by hand. (Answer: 9 — show the antiderivative step.)
2. **Substitution.** Evaluate `∫ 2y·e^(y²) dy` on [0, 1] using `t = y²`. Show `dt = 2y dy` carrying through.
3. **By parts.** Evaluate `∫ t·e^(−t) dt` on [0, ∞) with `u = t`, `dv = e^(−t) dt`. The boundary term dies; what survives?
4. **Gaussian integral.** Given `∫ e^(−t²) dt = √π` over the real line, compute `(1/√π)∫ e^(−t²) dt` and explain in one sentence what probability object this construction produces.

## Core exercise: verify the toolkit numerically

Run and record (values in Answer Keys, Lab 4):

```python
import numpy as np
from scipy import integrate

print(integrate.quad(lambda y: y**2, 0, 3)[0])                 # power rule
print(integrate.quad(lambda t: np.exp(-t**2), -12, 12)[0])     # gaussian
print(integrate.quad(lambda t: t*np.exp(-t), 0, 50)[0])        # by parts
print(integrate.quad(lambda t: t**2*np.exp(-t**2), -12, 12)[0])# normal needs this
```

Then the deliberate failure mode from the book: run `integrate.quad(lambda t: np.exp(-t**2), -np.inf, np.inf)` — fine here — and then `integrate.quad(lambda y: Normal_pdf_centered_at_100(y), -np.inf, np.inf)` (use `distkit.Normal(100, 3).pdf`). Record what comes back, and write two sentences explaining why the infinite window fails when the mass lives far from the origin.

## Debugging challenge: the vanished differential

A teammate standardises the Poisson-free E[Y] derivation for the Normal and gets `E[Y] = 0` for every distribution:

```python
# claimed symbolic step:
# E[Y] = (1/(sigma*sqrt(2*pi))) * INTEGRAL y * exp(-(y-mu)^2/(2*sigma^2)) dy
# substitute t = (y - mu)/(sigma*sqrt(2)), "so the integrand becomes t * exp(-t^2)"
# "the odd function integrates to 0, therefore E[Y] = 0"
```

The conclusion is absurd — but which exact step dropped what? Reconstruct the correct substitution including the differential `dy = σ√2 dt` and the surviving `μ` term, and give the final answer for `E[Y]` in terms of μ.

## Worksheet: the three integrals of Part 4

| Integral | Value | Tool used | Where Part 4 uses it |
|---|---|---|---|
| `∫ e^(−t²) dt` over R | | | |
| `∫ t·e^(−t²) dt` over R | | | |
| `∫ t²·e^(−t²) dt` over R | | | |

## Checklist

- [ ] Four warm-up drills shown by hand
- [ ] Numeric values recorded and matched to closed forms
- [ ] Infinite-window failure reproduced and explained
- [ ] Differential bug reconstructed correctly

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Substitution mechanics (including `dy`) | | | | |
| By parts on polynomial × exponential | | | | |
| Can name the three integrals and their values | | | | |
