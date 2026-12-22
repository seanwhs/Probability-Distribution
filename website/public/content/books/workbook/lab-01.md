# Lab 1 — Probability Foundations Drills

## Goals

1. Translate between plain English, set language, and probability notation without hesitation.
2. Apply conditional probability and Bayes' rule to a realistic triage problem.
3. Diagnose a classic independence bug by its symptom alone.

## Warm-up drills

Answer by hand, as fractions first and decimals second. *(Full worked answers: Answer Keys, Lab 1.)*

1. A fair die is rolled once. `P(even) = ?`, and `P(even | roll > 3) = ?` Are the two events independent?
2. Two fair coins are flipped. `P(both heads) = ?` What if you are told the *first* coin is heads?
3. A card is drawn from a standard 52-card deck. `P(heart | red) = ?` Compare with `P(heart)` and explain the direction of the change.

## Core exercise: the triage Bayes

A SOC tooling question Sean trains with, because the shape appears in every alert pipeline. Suppose:

* 1% of alerts are true threats: `P(T) = 0.01`
* the detector fires on 99% of true threats: `P(A | T) = 0.99`
* it also fires on 5% of benign alerts: `P(A | not T) = 0.05`

An alert just fired. Compute `P(T | A)` — the probability the alert is a true threat — showing the numerator and denominator separately. Then answer: if an analyst clears 100 alerts a day, roughly how many are true threats?

## Debugging challenge: the birthday bug

A teammate writes a function to estimate the probability that, among `n` people, at least two share a birthday (365 equally likely days, ignored leap years):

```python
def birthday_prob(n: int) -> float:
    p_no_match = 1.0
    for k in range(n):
        p_no_match *= (365 - k) / 365
    return 1.0 - p_no_match

print(birthday_prob(23))    # prints 0.5073 - correct: about even odds
print(birthday_prob(300))   # prints 1.0000 - suspicious?
print(birthday_prob(400))   # prints 1.0000
```

The function returns exactly 1.0 for every large n, and a colleague argues that means "matching is certain beyond ~150 people". Two questions: (a) Is the formula wrong, the arithmetic, or the interpretation? (b) `birthday_prob(60)` prints 0.9941 — is "certain" the right reading of 0.9941? Fix the *interpretation* in a one-sentence code comment, and state what the value really is (a probability, not a promise).

## Worksheet: conditioning table

For the triage scenario, fill in every cell before running any code:

| Quantity | Expression | Your value |
|---|---|---|
| prior | P(T) | |
| true-alert rate | P(A \| T) | |
| false-alarm rate | P(A \| not T) | |
| numerator of Bayes | P(A \| T)·P(T) | |
| total alarm rate | P(A) | |
| posterior | P(T \| A) | |
| true threats per 100 alerts | | |

## Checklist

- [ ] All three drills answered with fractions and decimals
- [ ] Bayes numerator and denominator computed separately
- [ ] Birthday bug diagnosed in writing (formula vs arithmetic vs interpretation)
- [ ] Worksheet complete without peeking at the key

## Self-assessment

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Conditional vs unconditional probability | | | | |
| Bayes rule applied by hand | | | | |
| Can explain why 99% sensitivity gives ~17% posteriors | | | | |
