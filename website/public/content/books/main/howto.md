# How to Read This Book

This is a **Draft Edition** of a complete, self-contained course on the two probability distributions that show up again and again in real engineering work: the **Poisson distribution**, which models counts of events in a fixed interval, and the **Normal distribution**, which models continuous quantities that cluster around a mean. The prose, code, derivations, and figures are all complete; the Draft label simply marks that the text is still open to reader feedback before a final pass.

## Who this book is for

The book is written for curious beginners — people who have done a little programming and a little probability, but who get lost when a textbook jumps from "a random variable is…" straight to "and clearly E[Y²] equals…". We do not skip steps. If a step seems obvious to you, skim it; if it does not, we have written it out.

The only prerequisites are terminal comfort, basic programming literacy (you can read a `def`, a `for`, and an `if`), and high-school calculus gently remembered. Every tool you need is set up in Part 0.

## The Four-Question Framework

Every major concept in this book is examined through the same four questions, marked with a **Four Questions** panel:

1. **What** is it — the definition, in plain words first and symbols second.
2. **Why** it matters — what breaks, or becomes expensive, if you do not know it.
3. **When** to use it — and, just as importantly, when *not* to.
4. **How** it works in practice — a step-by-step walkthrough with concrete numbers.

If you remember nothing else from a chapter, remember its four answers. The companion workbook gives you space to practise answering them yourself.

## How the parts fit together

Read the parts in order. Part 0 orients you; Part 1 installs the vocabulary (random variable, expected value, variance) that Parts 2 and 4 then use; Part 3 builds the calculus toolkit that Part 4 needs; Part 5 turns the math into runnable, tested Python; Part 6 is the reference shelf you come back to. The appendices widen the lens to neighbouring distribution families and four real-world case studies. Every part ends with a **Key Concept** panel summarising the load-bearing ideas, and every derivation is followed by a numerical cross-check so you can confirm each claim yourself.

## A note on the mathematics

Probability derivations involve integrals, summations, and multi-step algebra. Throughout this book, every key expression is explained in plain English before and after it appears, and where a derivation has several steps, the steps are numbered and the prose walks through each one.

## The companion repository

Everything in this book is backed by a repository you can run: the `distkit` Python package (the full source of every listing), the companion workbook, the engineering tutorial series that builds `distkit` step by step, and an interactive learning website with a 3-D Galton board laboratory. Run the tests, run the demo, and watch the closed-form math come true on real samples — that is the whole point.

> [!SAMPLE]
> All datasets in this book are **simulated sample data** with published seeds; every table and figure reproduces exactly on your machine. No real customer or staffing data is used anywhere.
