# How to Use This Workbook

Each lab is a standalone session of 30 to 60 minutes and follows the same structure:

* **Goals** — the three or four things you will be able to do afterwards.
* **Warm-up drills** — short computations that exercise the mechanics.
* **Core exercise** — the real task, with realistic (simulated) data.
* **Debugging challenge** — a seeded fault to find and fix; the symptom, never the cause, is described.
* **Worksheet** — a table or template you fill in (extra copies: duplicate the table).
* **Checklist** — exit criteria; tick every box before moving on.
* **Self-assessment** — score yourself against the rubric below.

## The self-assessment rubric

Score each lab from 0 to 3 per criterion. The intent is calibration, not grades: a 2 means "solid, could defend it in review".

| Level | Meaning in practice |
|---|---|
| 0 — Not yet | I followed the steps but could not reproduce them without the answer key. |
| 1 — Assisted | I can do it with the answer key open, and I understand each line I wrote. |
| 2 — Independent | I can do it cold and explain *why* each step works, including the pitfalls. |
| 3 — Can teach it | I can do it, explain it, and spot when someone else's version is subtly wrong. |

## Two rules that make the labs work

1. **Compute, never copy.** Every numeric answer in the Answer Keys was produced by code with a fixed seed. Produce your numbers the same way — if yours differ, the discrepancy is the lesson.
2. **Plot before you fit, fit before you claim.** The fastest route to a wrong conclusion is a model chosen before the histogram is drawn. Labs that involve data force the plot-first order.

## What you need

Python 3.10+ with NumPy, and — for the labs that build or use the toolkit — the `distkit` package from the companion repository (`cd distkit && pip install -e ".[dev]"`). scipy is needed for two verification steps and is installed by the `dev` extra. Everything runs locally; nothing needs the network.

> [!SAMPLE]
> All datasets in this workbook are **simulated sample data** with published seeds. Every table, count, and percentile can be regenerated bit-for-bit on your machine.
