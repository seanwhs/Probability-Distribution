# Answer Keys

Complete worked answers for every lab. Numbers were produced by code with the stated seeds; if yours differ, reproduce the computation before suspecting the arithmetic.

## Lab 0 — Orientation

**Baseline (re-answered in Lab 2).** `E[heads] = np = 10 × 0.3 = 3.0`. `P(heads ≥ 7) = Σ_{k=7}^{10} C(10,k)·0.3^k·0.7^(10−k) = 0.0160` (scipy: `stats.binom.sf(6, 10, 0.3) = 0.0159`). The intuition answer "20%" overstates the true 1.6% by more than a factor of ten — tails are always smaller than gut feeling suggests.

**Verification loop.** `python -m distkit verify` prints `all 8 checks passed`; the demo table matches the one printed in Part 5 of the main book (seed 42, n = 1,000,000).

## Lab 1 — Foundations

**Drills.**
1. `P(even) = 3/6 = 0.5`. `P(even | roll > 3):` outcomes above 3 are {4, 5, 6}, even ones are {4, 6}, so `2/3 ≈ 0.667`. Not independent — conditioning on "above 3" changed the probability, so the events are dependent.
2. `P(both heads) = 1/4`. Told the first is heads: `P(both | first) = 1/2` — independence in action; the new information collapsed one source of randomness.
3. `P(heart | red) = 13/26 = 0.5`, up from `P(heart) = 13/52 = 0.25`. Conditioning on "red" removed half the deck, including all the non-heart ways to fail.

**Triage Bayes.**
Numerator: `P(A|T)·P(T) = 0.99 × 0.01 = 0.0099`.
Denominator: `0.0099 + P(A|¬T)·P(¬T) = 0.0099 + 0.05 × 0.99 = 0.0099 + 0.0495 = 0.0594`.
Posterior: `P(T|A) = 0.0099 / 0.0594 = 0.1667` — about one true threat per six alerts. At 100 alerts a day the analysts see roughly 17 true threats. A 99%-sensitive detector with a 1% base rate is a *funnel*, not a verdict; base rates dominate.

**Birthday bug.** (a) The formula and arithmetic are correct — `1.0` is simply the value rounded to four decimals: `birthday_prob(300)` truly is 0.99999…, indistinguishable from 1 at print precision. (b) `0.9941` is a probability, not a promise: in 1,000 rooms of 60 people, about 6 have no shared birthday at all. Correct interpretation comment: `# returns the probability of at least one shared birthday; even 0.99 leaves ~1 in 100 rooms without a match`. The colleague's error is treating a high probability as certainty — the same error as "the mean is what happens".

## Lab 2 — Random Variables

**Pipeline.** (1) `0.1 + 0.3 + 0.4 + 0.2 = 1.0` ✓. (2) `F(0)=0.1, F(1)=0.4, F(2)=0.8, F(3)=1.0`. (3) `E[Y] = 0(0.1) + 1(0.3) + 2(0.4) + 3(0.2) = 1.70`; `E[Y²] = 0 + 0.3 + 1.6 + 1.8 = 3.70`; `Var = 3.70 − 1.70² = 3.70 − 2.89 = 0.81`; `σ = 0.90`. (4) Direct: `p(1) + p(2) = 0.7`; via CDF: `F(2) − F(0) = 0.8 − 0.1 = 0.7` ✓.

**Bernoulli(0.3).** PMF: `p(0)=0.7, p(1)=0.3`. `E[Y] = 0×0.7 + 1×0.3 = 0.30`. `E[Y²] = 0×0.7 + 1×0.3 = 0.30` — squaring changed nothing because the only values are 0 and 1, and `0² = 0`, `1² = 1`. `Var = 0.3 − 0.09 = 0.21`; at p = 0.5 it is 0.25 (the peak); at p = 0.99 it is 0.0099 — the curve is the upside-down parabola peaking at p = 0.5. Code check: `0.7 0.3 0.3 0.21`.

**Baseline revisited.** `E[heads] = 3.0`; `P(≥7) = 0.0159`. Your gap vs Lab 0 is personal data — most readers move from "20%" to "under 5%".

**Unweighted-mean bug.** (a) `sum(ys)/len(ys) = 6/4 = 1.5` is the plain average of the *values* — it treats y = 0 (probability 0.1) and y = 2 (probability 0.4) as equally common. (b) Their variance: `E[Y²]` is still correctly 3.7, so they computed `3.7 − 1.5² = 3.7 − 2.25 = 1.45` instead of `3.7 − 1.7² = 0.81`. The principle: **weighting** — every value enters once per unit of probability. Correct line: `sum(y*p for y, p in zip(ys, ps))` → 1.7, and the correct variance is 0.81.

## Lab 3 — Poisson

**Drills.** (1) `P(Y=0) = e^(−4) = 0.0183` — code agrees. (2) `P(Y=4) = e^(−4)·4^4/4! = 0.018316 × 256/24 = 0.1954`; it is the mode because for small λ the PMF rises while `λ^y` beats `y!` and falls once factorial takes over, peaking at y = ⌊λ⌋ = 4. (3) `P(Y ≥ 7) = 1 − F(6) = 1 − 0.8893 = 0.1107`; scipy's `sf(6, 4)` gives 0.1107 ✓. (4) The 95th percentile is 8: `F(7) = 0.9488 < 0.95`, `F(8) = 0.9786 ≥ 0.95`. The mean (4) and the 95th percentile (8) differ by a factor of two — the entire argument for percentile-based staffing.

**Shift exercise.** (1) Per shift: `Po(32)`, mean 32, sd `√32 = 5.66`. (2) `P(shift > 40) = 0.0707`; `P(shift ≤ 25) = 0.1228`. (3) 95th percentile = 42 (since `F(41) = 0.943 < 0.95 ≤ F(42)`); `P(shift > 42) ≈ 0.0366`. (4) Capacity 35: `P(shift > 35) = 0.2621`; simulation with seed 42 gives 0.2622 — overwhelmed roughly one shift in four. (5) Sample recommendation: *"Capacity 35 fails about 26% of shifts. The 95th-percentile volume is 42; sizing to 42 makes overload a deliberate 5% event instead of a weekly surprise."*

**44-alert mystery.** The second loop adds the *rate* `4` as if it were a *draw* — the rate is a parameter, not an observation; a draw is `rng.poisson(4)`. The line `total += 4` inside the "pages" pass double-counts: an escalation page is the same event as its alert, counted once. The correct 8-hour mean is `8 × 4 = 32`; the dashboard's 44 comes from compounding rate-as-draw and double-counting errors. One sentence each, as promised — but each sentence saves an incident.

## Lab 4 — Integrals

**Drills.** (1) `∫ y² = y³/3`, so `[y³/3]₀³ = 27/3 = 9`. (2) With `t = y²`, `dt = 2y dy`: the integral becomes `∫₀¹ e^(−t) dt·(−1)` — carefully: `∫ 2y e^(y²) dy = ∫ e^t dt = [e^t]₀¹ = e − 1 ≈ 1.718`. (3) `u = t, dv = e^(−t)dt` gives `∫ t e^(−t) = [−t e^(−t)]₀^∞ + ∫ e^(−t) dt = 0 + 1 = 1` — the boundary dies, the second term survives. (4) `(1/√π)∫ e^(−t²) dt = 1`; the construction is the standard Normal density: the Gaussian integral divided by its own total area is exactly a probability distribution.

**Numeric verification.** `9.000000`; `1.772454` (√π = 1.772454); `1.000000`; `0.886227` (= √π/2). The infinite-window Normal check returns ≈ 1e-11 — quad's sample points sit where the centred-at-100 bell is flat zero, so it never finds the mass. Window over μ ± 12σ instead; a numeric check that disagrees by orders of magnitude is usually a windowing bug.

**Vanished differential.** The substitution dropped `dy`: with `t = (y−μ)/(σ√2)`, we have `y = μ + σ√2·t` and `dy = σ√2·dt`. The y-term splits into a μ-term (μ × Gaussian integral = μ·√π) and a t-term (odd, cancels). So `E[Y] = μ` — not 0. The dropped `dy` deleted exactly the μ factor.

**Three integrals table.** `√π` (Gaussian integral); `0` (odd integrand over a symmetric interval); `√π/2` (by parts). Used in Part 4, respectively: normalisation/E-step μ-term, the E-step t-term (zero), and the Var-step `t²` term.

## Lab 5 — Normal

**Drills.** (1) `z(95) = −1.667`, `z(97) = −1.000`, `z(106) = +2.000`. (2) `P(Y < 95) = F(−1.667) = 0.0478` — on a "minimum 95 g" label this is the *underweight violation rate*, about one bag in 21. (3) Empirical (seed 42, n = 100,000): `0.6828, 0.9545, 0.9973` for k = 1, 2, 3 — each within ~0.0002 of theory. (4) `P(Y > 106) = 0.0228`. It is not `1 − 0.9545` because that would be the mass outside ±2σ on *both* sides; the top half alone is half of it: `(1 − 0.9545)/2 = 0.0228` ✓.

**QQ verdicts.** Sample A: scatter hugs the line end to end — Normal is a defensible model. Sample B: points bend up at the right tail (large quantiles far above the line) — the lognormal skew; a Normal fit would understate tail risk precisely where latency SLOs live.

**Study sizing.** (1) `SE = √(0.86 × 0.14 / 200) = 0.0245`. (2) 95% interval: `0.86 ± 1.96 × 0.0245 = (0.812, 0.908)`. (3) n for ±0.05: `(1.96/0.05)² × 0.86 × 0.14 = 185.0 → n = 186`; worst case p = 0.5: `1536.6 × 0.25 = 384.2 → n = 385`. (4) Verdict: at n = 200 the interval (0.81, 0.91) does clear an 80% bar, but only by ~1 point of margin; n = 385 guarantees ±5 points regardless of where p lands.

**Silent sigma.** True tail: `1 − F((190−180)/3) = 1 − F(3.333) = 0.000429`. Buggy tail: `1 − F((190−180)/9) = 1 − F(1.111) = 0.1333` — a 300× overstatement. Fix: `Normal(180, 3)  # sigma, NOT sigma^2: notation N(mu, sigma^2) but constructors take sigma` — and the review checklist line "unit-check every scale parameter".

## Lab 6 — Build & Verify

**Bernoulli lab.** Moments `p` and `p(1−p)`; PMF `p(0) = 1−p, p(1) = p`, sums to 1; validation raises for `p < 0` and `p > 1`; seeded sampling is bit-reproducible; at n = 200,000 empirical mean lands within 0.01 of p (typically ~0.001). Your class should be line-for-line equivalent to the shipped `Bernoulli` in `src/distkit/dist.py`.

**Overflow bug.** At `λ = 800, y = 800`: the naive line raises **`OverflowError: (34, 'Numerical result out of range')`** — the factor `800.0**800` overflows first (a float power beyond double range), so the multiplication never even happens; meanwhile `math.exp(-800)` underflows silently to `0.0`. The log-space version computes `800·ln 800 − 800 − lgamma(801)` — all finite — and returns a healthy **0.014103**. The two-line test shown in the lab pins `isfinite(pmf(800)) > 0` permanently.

**68% test.** `Normal(100, 9).cdf(109) − cdf(91) = 0.6827` — but only by accident: with σ = 9 the band ±9 is *one* sigma, not three, so the assertion passes for the wrong reason while the ±3σ intent silently fails. Corrected: `d = Normal(100, 3)` (sigma, not variance) and band ±3 → `cdf(109) − cdf(91) ≈ 0.9973` for the 99.7 rule, or band ±3 with σ = 3 meaning `cdf(103) − cdf(97) = 0.6827`. Prevention comment: `# second arg is SIGMA; notation N(mu, sigma^2) does not apply to code`.

**Ledger.** All eight rows report `PASSED` in a green run — `54 passed in 0.75s` plus your Bernoulli additions.

## Lab 7 — CLT

**Ladder (seed 2026, 20,000 replications).** n = 2: empirical mean 0.9979, sd 0.7074 (theory 0.7071). n = 10: sd ≈ 0.316 (theory 0.3162). n = 30: mean 0.9999, sd 0.1828 (theory 0.1826). The n = 30 histogram is visually Normal despite the exponential parent — the theorem in action.

**SLO.** n = 30: `z = 0.2 × √30 = 1.0954`, CLT tail `1 − Φ(1.0954) = 0.1367`; empirical 0.1335 — agreement to ~0.003, adequate for an SLO. n = 5: CLT says `1 − Φ(0.4472) = 0.3274`; empirical 0.2830 — a 0.044 absolute gap from the skew the theorem has not yet washed out. At n = 5, do not quote the Normal tail.

**Shared generator.** A module-level rng is consumed in call order: `simulate_a()` advances the stream, so `simulate_b()` sees different randomness depending on whether `a` ran first — tests pass alone and fail together. Fix: one rng per call, seed as a parameter:

```python
def simulate_a(seed: int = 42) -> float:
    rng = np.random.default_rng(seed)
    return rng.poisson(4, size=1000).mean()
```

Each function is now reproducible in isolation and in combination; same for `simulate_b`.

## Lab 8 — Choosing a Distribution

**Dataset.** Exactly the 30 values listed in the lab (seed 2026).

**Analysis.** Histogram: mass at 1–3, sparse middle, outliers at 14, 16, 18, 21, 25 — one-sided with a long tail. Mean = 7.37, variance = 35.63, **ratio = 4.84** — strongly overdispersed; Poisson (ratio ≈ 1) is rejected before any fitting.

**Compare fits.** Poisson at the mean: `P(day ≥ 15) = sf(14; 7.3667) = 0.0088`. Negative Binomial by moments: `r = mean²/(var − mean) = 54.27/28.27 = 1.92`, `p = r/(r + mean) = 0.2067`; tail `sf(14; 1.92, 0.2067) = 0.1168` — **13.2×** the Poisson value. A capacity plan built on the Poisson model would call a 15-alert day a once-in-114-days event; the matched NegBin calls it a once-in-9-days event. Simulated 95th percentiles (10,000 days, seed 77): Poisson 12, NegBin 19 — a seven-alert gap in capacity planning, entirely caused by the family choice.

**Equidispersion challenge.** The arithmetic was fine; the *modelling step* was wrong — choosing Poisson for data whose variance is 4.8× its mean contradicts equidispersion before any tail is computed. The Poisson argument breaks at "which family", not at `sf`.

## Lab 9 — Capstone

**Stages.** Plot: as Lab 8. Moments: mean 7.37, variance 35.63, ratio 4.84 → NegBin chosen. Fit: r = 1.92, p = 0.2067; expected-frequency table shows observed outliers (16, 18, 21, 25) that Poisson puts at near-zero probability. Simulate: with the code in the lab (seed 2026, fitted λ for the comparison run), **P90 = 11, P95 = 12, P99 = 15**; `P(day > 12) = 0.0404`. Under the matched NegBin the P95 rises to 19 — the memo's capacity number depends on the family, and the memo says so explicitly.

**Percentile that moved.** Most likely causes: λ computed from a subset of days (a different fitted mean shifts the quantiles), and a shared generator whose stream position differs between runs. Bulletproof version: derive `lam = days.mean()` from the full array, construct `rng = np.random.default_rng(2026)` on the same line as the draw, and pin `assert np.quantile(sim, 0.95) == 12` — if anyone changes λ or the stream, the assertion fails loudly instead of a memo quietly moving.

**Close the loop.** Baseline: `E[heads] = 3.0`, `P(≥7) = 0.0159`. If your rubric rows at 0–1 remain, the fastest fixes are Labs 2 and 4 — nearly every later computation stands on E/Var arithmetic and the substitution habit.
