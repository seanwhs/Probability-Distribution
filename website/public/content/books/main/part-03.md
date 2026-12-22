# Part 3 — Solving Integrals: The Calculus Toolkit

Continuous probability is integration: every continuous probability, expectation, and variance is the area under a curve. The good news is that you need only four tools, and the Normal derivation of Part 4 uses each exactly once. This part hands you the toolkit and verifies every claim numerically.

## The toolkit

**Tool 1 — the power rule.** For any exponent n other than −1:

$$\int y^{n}\, dy = \frac{y^{n+1}}{n+1} + C$$

**Tool 2 — substitution.** If the integrand is messy, name the messy part t, translate the differential `dy` along with everything else, integrate the simpler form, then translate back. In the Normal derivation, the substitution `t = (y − μ)/(σ√2)` converts any Normal integral into a Gaussian-integral-shaped one.

**Tool 3 — integration by parts.** The product rule of calculus, rearranged:

$$\int u\, dv = uv - \int v\, du$$

It is the tool for integrals where a polynomial sits next to an exponential, such as the `t² e^(−t²)` that appears when computing Normal variance.

**Tool 4 — the Gaussian integral.** The single most useful fact in continuous probability:

$$\int_{-\infty}^{\infty} e^{-t^{2}}\, dt = \sqrt{\pi}$$

There is no elementary antiderivative for `e^(−t²)` — no combination of polynomials, exponentials, and trig functions differentiates to it — yet the definite integral over the whole line is exactly √π. (The classic proof squares the integral and switches to polar coordinates.) This one line is why every Normal PDF normalises, and why `E[Y] = μ` falls out in Part 4.

> [!FOUR]
> **The calculus toolkit.** *What:* four techniques — power rule, substitution, integration by parts, and the Gaussian integral — that cover every integral in this book. *Why:* continuous probabilities, means, and variances are integrals; without tools 2–4 the Normal distribution is an unmapped country. *When:* differentiate-free integrands yield to the power rule; composites yield to substitution; polynomial-times-exponential yields to parts; anything bell-shaped reduces to the Gaussian integral. *How:* the worked checks below evaluate each integral numerically, and Part 4 assembles them into the two Normal derivations.

## Why P(Y = exact value) = 0 for continuous Y

A single point has zero width, so the area above it is zero. This is geometry, not a paradox. In practice you always ask about intervals: `P(1.99 ≤ Y ≤ 2.01)`, or `P(Y > 70)` — never "did Y land on exactly 2.000…?".

Two consequences are worth naming. First, `P(Y < a) = P(Y ≤ a)` for continuous variables — the boundary does not matter — so "less than" and "at most" are interchangeable. Second, a density value can exceed 1 (the standard Normal peaks at ≈ 0.399, but a tight Normal can peak above 1); only *areas* must stay between 0 and 1. If you ever catch yourself reading a density value as a probability, convert it to an area first.

## Numerical checks for every tool

Claims about integrals are cheap to verify with scipy's quadrature. The snippet below checks the power rule, the Gaussian integral, and the by-parts identity — run it; each printed number should match its closed form to six decimals.

```python
# Verify the toolkit numerically. Expected output shown in comments.
import numpy as np
from scipy import integrate

# Power rule: integral of y^2 over [0, 3] must be 3^3 / 3 = 9.
val, _ = integrate.quad(lambda y: y**2, 0, 3)
print(f"{val:.6f}")                     # 9.000000

# Gaussian integral over the whole line must be sqrt(pi) = 1.772454.
val2, _ = integrate.quad(lambda t: np.exp(-t**2), -12, 12)
print(f"{val2:.6f}  sqrt(pi) = {np.sqrt(np.pi):.6f}")   # 1.772454  sqrt(pi) = 1.772454

# By parts: integral of t * exp(-t) over [0, inf) is 1  (u = t, dv = e^-t dt).
val3, _ = integrate.quad(lambda t: t * np.exp(-t), 0, 50)
print(f"{val3:.6f}")                    # 1.000000
```

One subtlety hides in that snippet, and it cost us a real test failure while building `distkit`: numeric integrators over an *infinite* range sample points near zero, and a bell centred at y = 100 has essentially zero height there — scipy's `quad` over `(−∞, ∞)` returned ≈ 1e-11 for a Normal PDF whose true area is exactly 1. The fix is to integrate over a finite window that certainly contains the mass, for example μ ± 12σ. When a numeric check disagrees with theory by orders of magnitude, suspect the *window*, not the math.

> [!TIP]
> A practical bound: a Normal within ±12σ of its mean carries all but a few parts in 10^33 of its probability. Any window that wide is effectively the whole line for double-precision arithmetic.

## What Part 4 will need

Part 4 evaluates exactly three integrals after substituting `t = (y − μ)/(σ√2)`:

1. `∫ e^(−t²) dt` over the whole line — the Gaussian integral, giving √π.
2. `∫ t·e^(−t²) dt` over the whole line — zero, because the integrand is *odd* (t is odd, `e^(−t²)` is even, and an odd function's symmetric integral cancels itself).
3. `∫ t²·e^(−t²) dt` over the whole line — √π/2, by integration by parts (write `t²·e^(−t²) = t · t·e^(−t²)` and let `dv = t·e^(−t²) dt`).

Keep those three values — √π, 0, √π/2 — in your pocket. The entire Normal moment derivation is the careful bookkeeping of which one multiplies which term.

> [!KEY]
> **Integrals, in one panel.** Continuous probability is area. The power rule handles polynomials; substitution reshapes messy integrands into the Gaussian integral; integration by parts handles `t²` next to `e^(−t²)`; and `∫ e^(−t²) dt = √π` is the fact that makes every Normal PDF normalise and every Normal moment tractable. Single points have zero probability, densities may exceed 1, and numerical checks must integrate over a window containing the mass — not over an infinite range the sampler cannot see past.
