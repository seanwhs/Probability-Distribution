"""Report generator: turns a sample into a docx write-up.

Closes the loop from data -> distribution -> document. python-docx is an
optional dependency: install with `pip install distkit[report]`. The import
is lazy so the core math package works without it.
"""

from __future__ import annotations

import pathlib

from distkit.dist import Poisson
from distkit.moments import MomentsResult, compare
from distkit.sampler import DEFAULT_SEED


def build_report(lambda_: float, n: int = 100_000, seed: int = DEFAULT_SEED, out: str | pathlib.Path = "distkit-report.docx") -> pathlib.Path:
    """Generate a one-page docx report for a Poisson(lambda) sample."""
    try:
        import docx  # type: ignore[import-untyped]
    except ImportError as exc:  # pragma: no cover - depends on env
        raise SystemExit(
            "The report generator needs python-docx. Install it with: "
            "pip install 'distkit[report]'"
        ) from exc

    dist = Poisson(lambda_)
    result: MomentsResult = compare(dist, n, seed=seed)

    document = docx.Document()
    document.add_heading("Poisson sample report", level=1)
    document.add_paragraph(
        f"Distribution: Y ~ Poisson(lambda = {lambda_:g}). "
        f"Sample size n = {n:,}, seed = {seed} (reproducible)."
    )
    document.add_heading("Predictions vs measurements", level=2)
    table = document.add_table(rows=1, cols=4)
    table.style = "Light Grid Accent 1"
    header = table.rows[0].cells
    for i, text in enumerate(["Quantity", "Analytic", "Empirical", "Relative error"]):
        header[i].text = text
    rows = [
        ("E[Y]", f"{result.analytic_mean:.4f}", f"{result.empirical_mean:.4f}", f"{result.mean_rel_err:+.2e}"),
        ("Var[Y]", f"{result.analytic_variance:.4f}", f"{result.empirical_variance:.4f}", f"{result.variance_rel_err:+.2e}"),
    ]
    for values in rows:
        cells = table.add_row().cells
        for i, text in enumerate(values):
            cells[i].text = text
    document.add_heading("Reading", level=2)
    document.add_paragraph(
        "The empirical mean and variance both sit close to lambda, as the "
        "equidispersion theorem predicts. Residual differences shrink like "
        "1/sqrt(n); raise n to tighten them."
    )
    out_path = pathlib.Path(out)
    if out_path.parent != pathlib.Path(""):
        out_path.parent.mkdir(parents=True, exist_ok=True)
    document.save(str(out_path))
    return out_path
