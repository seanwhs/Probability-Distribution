> Status: Completed [Parts 0–5] | Active: [Part 6] | Next: [Part 7]

# Part 6 — CLI & Report Generator

`distkit` becomes a *tool* in this part: a command-line interface with three subcommands, structured logging behind a `--verbose` flag, and a report generator that turns a sample into a docx write-up — data to distribution to document, in one command.

## Step 1 — The CLI skeleton

**The Target.** `python -m distkit demo | verify | report`, each subcommand with its own flags, `--help` everywhere, and errors that print one readable line instead of a traceback.

**The Concept.** argparse's subcommand pattern (`git`-style) scales naturally: one root parser, one child per verb, each child carrying only its own flags. The error-handling contract from Part 1 pays off here — every bad parameter already raises `ValueError` at the boundary, so `main()` catches exactly that one type and prints `error: <message>` with exit code 2. Unix exit codes are part of the API: 0 is success, 1 is a failed verification, 2 is bad usage — CI scripts in Part 7 will depend on it.

**The Implementation.** `distkit/src/distkit/cli.py` (structure):

```python
"""Command-line interface: python -m distkit demo | verify | report."""

from __future__ import annotations

import argparse
import logging
import sys

from distkit.dist import Normal, Poisson
from distkit.moments import compare, convergence_table, rel_errors_shrink, sweep
from distkit.sampler import DEFAULT_SEED


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="distkit",
        description="Poisson and Normal distributions, derived and verified.",
    )
    parser.add_argument("--verbose", action="store_true", help="debug logging to stderr")
    sub = parser.add_subparsers(dest="command", required=True)

    demo = sub.add_parser("demo", help="analytic vs empirical moments at n = 1,000,000")
    demo.add_argument("--seed", type=int, default=DEFAULT_SEED)
    demo.set_defaults(func=cmd_demo)

    verify = sub.add_parser("verify", help="fast closed-form self-checks")
    verify.add_argument("--seed", type=int, default=DEFAULT_SEED)
    verify.set_defaults(func=cmd_verify)

    report = sub.add_parser("report", help="write a one-page docx report")
    report.add_argument("--lambda", dest="lambda_", type=float, default=4.0)
    report.add_argument("--n", type=int, default=100_000)
    report.add_argument("--seed", type=int, default=DEFAULT_SEED)
    report.add_argument("--out", default="distkit-report.docx")
    report.set_defaults(func=cmd_report)
    return parser


def main(argv=None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    logging.basicConfig(
        level=logging.DEBUG if getattr(args, "verbose", False) else logging.WARNING,
        format="%(name)s %(levelname)s %(message)s",
        stream=sys.stderr,
    )
    try:
        return int(args.func(args))
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
```

Logging stays in the library's lane: the CLI owns *configuration* (level, format, stream), the library owns only `logger.debug(...)` calls. Note `--lambda` needs `dest="lambda_"` because `lambda` is a Python keyword — a small kindness future-you will not have to rediscover. And `__main__.py` (two lines calling `main()`) is what makes `python -m distkit` work at all.

**The Verification.**

```bash
python -m distkit --help          # usage + subcommand list
python -m distkit report --lambda 0 --out x.docx; echo "exit=$?"
# error: lambda_ (0.0) must be > 0
# exit=2
```

*Expected:* help text, then the one-line error and exit code 2 — no traceback anywhere. *Troubleshooting:* a traceback means the `try/except ValueError` was skipped; a silent exit 0 means the except block forgot its `return 2`.

## Step 2 — `verify`: the self-audit command

**The Target.** A two-second, pytest-free health check that validates every closed form in any environment — including a colleague's laptop that never installed your test suite.

**The Concept.** Tests live in the repo; verification sometimes needs to happen *outside* it — after a deployment, inside a container, on a data scientist's machine with a different numpy. `verify` is the same claims as the suite, condensed to eight checks with no test framework: the equidispersion identities, the PMF sum, `cdf(μ) = 0.5`, the 68% rule, and the sweep-shrinks property. Each check prints nothing when green and everything when red; failures accumulate and the command exits 1 so scripts can gate on it.

**The Implementation.** `cmd_verify` in `cli.py` (abridged — the shipped version also checks `Poisson.mean/variance` and `Normal.mean/variance` separately, eight checks in total):

```python
def cmd_verify(args) -> int:
    failures: list[str] = []
    checks = 0

    def check(label: str, ok: bool) -> None:
        nonlocal checks
        checks += 1
        if not ok:
            failures.append(label)

    lam = 4.0
    p = Poisson(lam)
    check("Poisson.mean == lambda", abs(p.mean() - lam) < 1e-12)
    check("Poisson.variance == lambda", abs(p.variance() - lam) < 1e-12)
    total = sum(p.pmf(k) for k in range(0, 500))
    check("Poisson.pmf sums to 1", abs(total - 1.0) < 1e-9)

    mu, sigma = 100.0, 3.0
    nd = Normal(mu, sigma)
    check("Normal.cdf(mu) == 0.5", abs(nd.cdf(mu) - 0.5) < 1e-12)
    lo, hi = mu - sigma, mu + sigma
    check("68% within one sigma", abs((nd.cdf(hi) - nd.cdf(lo)) - 0.6827) < 1e-3)

    sweep_results = sweep(Normal(mu, sigma), sizes=[1_000, 100_000], seed=args.seed)
    check("sweep errors shrink", rel_errors_shrink(sweep_results))

    if failures:
        for f in failures:
            print(f"  - {f}")
        return 1
    print(f"distkit verify: all {checks} checks passed.")
    return 0
```

**The Verification.**

```bash
python -m distkit verify          # distkit verify: all 8 checks passed.
echo $?                            # 0
```

*Expected:* exactly that line and exit 0. *Troubleshooting:* a failing `sweep errors shrink` on unusual hardware usually means Monte Carlo noise pushed past the tolerance ratio — rerun with a different `--seed` before suspecting the math.

## Step 3 — `report`: sample to docx

**The Target.** `python -m distkit report --lambda 4 --out report.docx` writing a one-page report: identity line, predictions-vs-measurements table, reading paragraph.

**The Concept.** A report is a *deliverable argument*: here is the model, here is what the theory predicts, here is what a seeded sample measured, here is the reading. python-docx is an **optional extra** (`pip install "distkit[report]"`) because the math core must stay light; the import is lazy, so a missing dependency produces a helpful one-line install hint instead of an import crash. Path handling is explicit — the output path is normalised through `pathlib.Path`, parents are created on demand, and nothing is written outside the path the user named.

**The Implementation.** `distkit/src/distkit/report.py` (core):

```python
def build_report(lambda_, n=100_000, seed=DEFAULT_SEED, out="distkit-report.docx"):
    """Generate a one-page docx report for a Poisson(lambda) sample."""
    try:
        import docx
    except ImportError as exc:
        raise SystemExit(
            "The report generator needs python-docx. Install it with: "
            "pip install 'distkit[report]'"
        ) from exc

    dist = Poisson(lambda_)
    result = compare(dist, n, seed=seed)

    document = docx.Document()
    document.add_heading("Poisson sample report", level=1)
    document.add_paragraph(
        f"Distribution: Y ~ Poisson(lambda = {lambda_:g}). "
        f"Sample size n = {n:,}, seed = {seed} (reproducible)."
    )
    # ... table: Quantity | Analytic | Empirical | Relative error ...
    document.save(str(out))
    return Path(out)
```

**The Verification.**

```bash
pip install "python-docx>=1.1"
python -m distkit report --lambda 4 --out /tmp/report-test.docx
# report written to /tmp/report-test.docx
ls -la /tmp/report-test.docx       # ~37 KB, opens in Word/LibreOffice
```

*Expected:* the file exists and opens with a heading, the identity line (`lambda = 4`, `n = 100,000`, `seed = 42`), and a four-column table. *Troubleshooting:* the `SystemExit` hint means the extra is missing — the message itself is the fix.

> **Deep Dive & Reference — operations readiness.** Three production concerns, handled honestly at this scale. **Timeouts:** the test suite carries `pytest-timeout` at 120 s (Part 5); the CLI's longest job (`demo`, ~10⁶ draws) runs in about a second, and `report`'s work is bounded by `--n` — so the *inputs* bound the runtime, which is the design you want. **Secret hygiene:** `distkit` reads no environment variables for behaviour, makes no network calls, and logs seeds, never data — there is nothing to leak, and `.gitignore` keeps venvs, builds, and generated reports out of history. **Resource limits:** `--n` is user-controlled, so a hostile `--n 10**12` is a *documented* cost, not a crash — the same trade-off every batch tool makes; clamping it is a one-line policy decision away if you need it.

> **Deep Dive & Reference — exit-code contract.** `0` success, `1` verification failure, `2` usage/parameter error. In CI (Part 7) the pipeline gates on these: `python -m distkit verify || exit 1` turns the math into a deployment blocker. Scripts that ignore exit codes turn every failure into a success story — this one does not.

**Next:** [Part 7 — Packaging, CI & Capstone](./part-07-packaging-ci-and-capstone.md).
