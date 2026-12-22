# Lab 0 — Orientation & Baseline

![A Galton board: many small yes/no steps building a bell curve, the course in one picture](ASSETS:cartoon-galton.png)

## Goals

1. Set up a workspace where every experiment is reproducible.
2. Calibrate yourself against the rubric with a first score.
3. Run one closed-form claim end to end: derived, coded, simulated, compared.

## Warm-up: your baseline

Before touching any content, attempt this and record your time. Do not look anything up.

**Baseline task.** A coin with p = 0.3 is flipped 10 times. Without a library, estimate: (a) the expected number of heads; (b) whether "7 or more heads" is closer to 1%, 5%, or 20%.

Keep the answer. After Lab 2 (foundations) and Lab 3 (Poisson/binomial arithmetic) you will re-answer it and compare.

## Set up the workspace

```bash
mkdir -p pdcourse && cd pdcourse
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install "numpy>=1.24" scipy pytest
# clone or copy the companion repository, then:
cd distkit && pip install -e ".[dev]" && pytest
```

Expected: `54 passed in under a second`. If any test fails, stop — everything later assumes a green suite.

- [ ] venv created and activated
- [ ] `pytest` is green (54 tests)
- [ ] baseline task answered and timestamped

## First closed-form loop

Run the toolkit's own verification loop once, so you have seen the whole story in one command:

```bash
python -m distkit verify
python -m distkit demo
```

The first prints `all 8 checks passed`; the second prints the analytic-versus-empirical table for `Poisson(4)` and `Normal(100, 3)` at a million samples. You have just watched the book's entire argument execute in three seconds.

## Worksheet: your starting model card

Fill this in now, and again after Lab 8 — the difference is your progress.

| Field | Your answer (now) |
|---|---|
| A count variable I meet weekly | |
| Its average rate per interval | |
| A measurement variable I meet weekly | |
| What I currently assume about its spread | |
| How I would check that assumption | |

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Environment reproducible from a clean machine | | | | |
| I can state what `distkit` verifies and how | | | | |
| Baseline task attempted honestly | | | | |

> [!TIP]
> Keep a single `notes.md` next to your code. Every lab's worksheet answers belong there — by Lab 9 you will have assembled a personal reference no textbook could have written for you.
