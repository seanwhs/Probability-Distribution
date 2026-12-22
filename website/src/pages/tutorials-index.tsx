import { Link } from "react-router-dom";
import { ArrowRight, Clock, FileCode2 } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TUTORIALS } from "@/lib/content";

const SERIES_BLURB: Record<string, string> = {
  "part-00":
    "Product & learning outcomes, audience & prerequisites, the end-to-end architecture (Mermaid + ASCII), the roadmap, and the workspace tree with exact setup commands.",
  "part-01":
    "The packaging contract, two abstract base classes, validation at the boundary, the Bernoulli atom, public exports and logging hygiene.",
  "part-02":
    "The full Poisson class: log-space PMF with lgamma, inherited CDF, equidispersion moments, seeded sampling — pinned by scipy cross-check tests.",
  "part-03":
    "The Normal class: PDF via z-scores, CDF through the standard library's erf, the 68–95–99.7 fingerprint tests, and the σ-vs-σ² contract.",
  "part-04":
    "Seeded sampling as policy, the moments service (analytic vs empirical), the sweep ladder, and the demo table reproduced digit for digit.",
  "part-05":
    "The four families of numerical tests, tolerance tiers, error-path tests, speed and pytest-timeout ceilings — coverage as a map, not a score.",
  "part-06":
    "The CLI (demo | verify | report), structured logging behind --verbose, the docx report generator, timeouts and secret hygiene, and the exit-code contract.",
  "part-07":
    "Building a wheel, the GitHub Actions matrix, the seven-box release checklist, and the capstone that puts distkit to work on real data.",
};

export function TutorialsIndexPage() {
  return (
    <div className="container py-10">
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Engineering Tutorial Series</h1>
        <p className="mt-2 text-muted-foreground">
          Build <code className="rounded bg-muted px-1 font-mono text-sm">distkit</code> — a small,
          production-minded Python toolkit — from an empty directory to a tested, CI-ready repository.
          Python 3.12 · NumPy · SciPy (referee only) · pytest. Every step follows{" "}
          <em>Target → Concept → Implementation → Verification</em>, with Deep Dive &amp; Reference sections
          for the trade-offs.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {TUTORIALS.map((t) => (
          <Card key={t.id} className="flex flex-col transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <Badge variant={t.order === 0 ? "accent" : "secondary"}>Part {t.order}</Badge>
                <Badge variant="outline">
                  <FileCode2 className="mr-1 h-3 w-3" aria-hidden /> {t.file}
                </Badge>
                <Badge variant="outline">
                  <Clock className="mr-1 h-3 w-3" aria-hidden /> {25 + t.order * 5} min
                </Badge>
              </div>
              <CardTitle className="text-base leading-snug">
                <Link to={`/tutorials/${t.id}`} className="hover:text-primary">
                  {t.title}
                </Link>
              </CardTitle>
              <CardDescription>{SERIES_BLURB[t.id]}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button asChild variant="ghost" size="sm" className="px-2 text-primary">
                <Link to={`/tutorials/${t.id}`}>
                  Read part {t.order} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
