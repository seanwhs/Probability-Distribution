"""Command-line interface: python -m distkit demo | verify | report.

Design rules mirrored from the book:
* clear subcommands with --help;
* validation errors surface as readable messages, not tracebacks;
* no secrets, no network: everything runs locally and deterministically.
"""

from __future__ import annotations

import argparse
import logging
import sys

from distkit.dist import Normal, Poisson
from distkit.moments import compare, convergence_table, rel_errors_shrink, sweep
from distkit.sampler import DEFAULT_SEED


def cmd_demo(args: argparse.Namespace) -> int:
    """Print the analytic-vs-empirical table for the two headline distributions."""
    logger = logging.getLogger("distkit.cli")
    n = 1_000_000
    results = [
        compare(Poisson(4.0), n, seed=args.seed),
        compare(Normal(100.0, 3.0), n, seed=args.seed + 1),
    ]
    logger.debug("demo finished: %d distributions at n=%d", len(results), n)
    print(f"distkit demo -- {n:,} samples per distribution, seed {args.seed}")
    print(convergence_table(results))
    return 0


def cmd_verify(args: argparse.Namespace) -> int:
    """Fast numeric self-check of the closed forms, no pytest required."""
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
    check("Normal.mean == mu", abs(nd.mean() - mu) < 1e-12)
    check("Normal.variance == sigma^2", abs(nd.variance() - sigma**2) < 1e-12)
    check("Normal.cdf(mu) == 0.5", abs(nd.cdf(mu) - 0.5) < 1e-12)
    lo, hi = mu - sigma, mu + sigma
    check("68% within one sigma", abs((nd.cdf(hi) - nd.cdf(lo)) - 0.6827) < 1e-3)

    sweep_results = sweep(Normal(mu, sigma), sizes=[1_000, 100_000], seed=args.seed)
    check("sweep errors shrink", rel_errors_shrink(sweep_results))

    if failures:
        print(f"distkit verify: {len(failures)}/{checks} checks FAILED")
        for f in failures:
            print(f"  - {f}")
        return 1
    print(f"distkit verify: all {checks} checks passed.")
    return 0


def cmd_report(args: argparse.Namespace) -> int:
    """Generate a docx write-up for a Poisson sample (needs distkit[report])."""
    from distkit.report import build_report

    path = build_report(lambda_=args.lambda_, n=args.n, seed=args.seed, out=args.out)
    print(f"report written to {path}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="distkit",
        description="Poisson and Normal distributions, derived line by line and verified by simulation.",
    )
    parser.add_argument("--verbose", action="store_true", help="enable debug logging to stderr")
    sub = parser.add_subparsers(dest="command", required=True)

    demo = sub.add_parser("demo", help="analytic vs empirical moments at n = 1,000,000")
    demo.add_argument("--seed", type=int, default=DEFAULT_SEED)
    demo.set_defaults(func=cmd_demo)

    verify = sub.add_parser("verify", help="fast closed-form self-checks")
    verify.add_argument("--seed", type=int, default=DEFAULT_SEED)
    verify.set_defaults(func=cmd_verify)

    report = sub.add_parser("report", help="write a one-page docx report")
    report.add_argument("--lambda", dest="lambda_", type=float, default=4.0, help="Poisson rate (default 4.0)")
    report.add_argument("--n", type=int, default=100_000, help="sample size (default 100000)")
    report.add_argument("--seed", type=int, default=DEFAULT_SEED)
    report.add_argument("--out", default="distkit-report.docx")
    report.set_defaults(func=cmd_report)

    return parser


def main(argv: list[str] | None = None) -> int:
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
        # Bad parameters reach the user as a readable message, not a traceback.
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
