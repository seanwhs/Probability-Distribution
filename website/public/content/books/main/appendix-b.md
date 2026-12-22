# Appendix B — Real-World Case Studies & Capstone

Four compact case studies show the two headline distributions (and their neighbours) earning their keep in situations that will feel familiar. All numbers are computed from the stated models — the sample data behind each scenario is simulated with the seeds in the companion repository.

## Case 1 — The SOC alert queue

**Setting.** Security alerts arrive at a Security Operations Centre. During peak hours arrivals run at λ = 6 per hour; an analyst shift is 8 hours; triage times average 8 minutes and are roughly Exponential.

**The count question.** With arrivals `Po(6)` per hour, an 8-hour shift sees `Po(48)` alerts on average (rates scale with the interval), with standard deviation √48 ≈ 6.93. The worrying shift is not the average one: `P(shift > 60 alerts) ≈ 0.0395` — about one shift in 25 — and the 95th and 99th percentiles sit at 60 and 65 alerts.

**The staffing conclusion.** Staffing for the mean (48) leaves you short roughly one shift in four, because the Poisson's mass is not symmetric around its hump. Staffing for the 95th percentile (60) makes overload a deliberate 5% risk; the 99th percentile (65) pushes it to 1%. The distribution does not make the decision — it prices the options. Per hour, the same logic says a per-analyst intake above 10 in any single hour is a one-in-twenty event worth a contingency plan.

![Probability a shift exceeds capacity k, with the 95th percentile marked](ASSETS:soc-staffing.png)

## Case 2 — The latency SLO

**Setting.** An API's latency is right-skewed: a floor near 40 ms, a bulk around 100–200 ms, and a long tail from garbage collection, retries, and cold caches. The team reports the mean, 180 ms, against an SLO of 500 ms.

**What goes wrong.** The mean answers "what does a typical request weigh in total?" — but nobody experiences the average request; they experience one request. Tail percentiles are the operational truth: if p95 = 420 ms and p99 = 690 ms, then one request in 25 breaches the SLO *by construction*, while the dashboard stays green on the mean.

**The fix.** Report p50/p95/p99 as the primary numbers. When it comes to *modelling*, do not fit a Normal to the raw latencies — the QQ plot bends away from the line at both ends. Either fit Lognormal/Gamma directly (both designed for positive skew) or log-transform and fit a Normal to the logs, which is the same thing as Lognormal with extra bookkeeping.

## Case 3 — The AI evaluation claim

**Setting.** An agent answers 200 exam questions; 172 are correct. The team announces "the model is 86% accurate".

**The statistics.** The estimate is `p̂ = 0.86`, but a 200-question exam has a sampling error of its own: the standard error is `√(p̂(1−p̂)/n) ≈ 0.0245`, so a 95% interval runs from 0.812 to 0.908. The honest claim is "86% ± 5 points on this question set".

**Why it matters.** Downstream decisions — ship vs retrain, safety sign-off — need to know whether 86% is *meaningfully* above the 80% bar. With n = 200 the interval clears it, but a 190-question rerun would overlap. Binomial/Normal thinking turns an argument about vibes into a question about sample size; the workbook's Lab 5 makes you compute the n that would settle it.

## Case 4 — Quality control at the bolt factory

**Setting.** A line makes bolts with defect probability p = 0.01. A batch has 500 bolts.

**The statistics.** Defects per batch are `B(500, 0.01)`, mean 5 — and by the rare-event rule, effectively `Po(5)`: the PMFs agree to within 0.0009 at every count. `P(zero defects) = e^(−5) ≈ 0.0067`.

**The management trap.** "Zero defects this batch — the new process works!" is, under the old model, a 1-in-150 fluke: pure Poisson noise, no improvement required. Distributions keep you honest: before crediting a change, ask what the old model predicts for the observed value. If the observation is ordinary under the null, the data said nothing.

## Capstone: a 30-day count study

Bring the whole book to bear on a count you care about — alerts, tickets, orders, builds. Collect 30 days of counts, then:

1. **Plot it.** Time series plus histogram. Eyeball before arithmetic.
2. **Compare moments.** Compute mean and variance. Are they close (Poisson plausible) or is variance well above (overdispersion — Negative Binomial)?
3. **Fit and check.** Fit Poisson(λ̂ = mean) and compare observed against expected frequencies per count value.
4. **Simulate.** Draw 10,000 synthetic days and report the 90th/95th/99th percentiles of the daily count.
5. **Decide.** Write a one-page memo: what staffing level, threshold, or SLO follows from the percentiles, and what the chosen risk percent means in events per year.

The companion workbook's final lab is this capstone, with a worked answer for a simulated alert dataset so you can check every step of your own study.

> [!KEY]
> **Case studies, in one panel.** The SOC queue prices staffing percentiles from Poisson arithmetic (mean 48, but the 95th percentile is 60). The latency SLO fails politely at the mean and loudly at p99 — percentiles and skew-aware models, never a bare Normal on raw data. The AI evaluation earns its error bars: 86% ± 5 on 200 questions. The bolt factory shows "zero defects" to be a 1-in-150 fluke under the old model. Same two distributions, every time: model the count, price the tail, and let the numbers argue.
