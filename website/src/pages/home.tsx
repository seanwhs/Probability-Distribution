import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Boxes, Download, FlaskConical, GraduationCap, Library, Search } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TUTORIALS } from "@/lib/content";
import { withBase } from "@/lib/base";

export function HomePage() {
  return (
    <div>
      {/* hero */}
      <section className="hero-grid border-b bg-gradient-to-b from-secondary/60 to-background">
        <div className="container flex flex-col items-center gap-6 py-16 text-center md:py-24">
          <Badge variant="secondary" className="gap-2">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden /> Draft Edition · full curriculum, readable online
          </Badge>
          <h1 className="max-w-3xl text-balance text-4xl font-extrabold tracking-tight md:text-6xl">
            Probability Distributions,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              from first principles to running code
            </span>
          </h1>
          <p className="max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
            Poisson and Normal, derived line by line and verified by simulation. Read the complete books,
            build the <code className="rounded bg-muted px-1 font-mono text-sm">distkit</code> package with the
            tutorial series, play with the 3-D Galton board, and check every claim against real runnable code.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/books/main/part-00">
                Start reading <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/game">Open the 3D Lab</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={withBase("downloads/main-book.pdf")} download>
                <Download className="h-4 w-4" aria-hidden /> Main book PDF
              </a>
            </Button>
          </div>
          <img
            src={withBase("content/assets/hero-galton.png")}
            alt="Isometric illustration of a Galton board building a bell curve"
            className="mt-4 w-full max-w-3xl rounded-xl border shadow-lg"
          />
        </div>
      </section>

      {/* feature cards */}
      <section className="container py-14">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              title: "Two complete books",
              body: "The main book derives everything; the companion workbook drills it with labs, debugging challenges, and full answer keys.",
              to: "/books",
              cta: "Read online",
            },
            {
              icon: GraduationCap,
              title: "8-part tutorial series",
              body: "Build distkit step by step in Python: architecture, log-space PMFs, seeded sampling, tests that pin the math, CLI, and CI.",
              to: "/tutorials",
              cta: "Start building",
            },
            {
              icon: Boxes,
              title: "3-D Galton board lab",
              body: "Drop balls through pegs, watch Binomial(11, ½) emerge in the bins, overlay the expected PMF, then take the quiz.",
              to: "/game",
              cta: "Play & learn",
            },
            {
              icon: Library,
              title: "Uploader & library",
              body: "Add your own books, docs, comics, videos, and stories — persisted in your browser and exportable as a JSON manifest.",
              to: "/library",
              cta: "Open library",
            },
          ].map(({ icon: Icon, title, body, to, cta }) => (
            <Card key={title} className="flex flex-col transition-shadow hover:shadow-md">
              <CardHeader>
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{body}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <Button asChild variant="ghost" size="sm" className="px-2 text-primary">
                  <Link to={to}>
                    {cta} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* curriculum map */}
      <section className="border-t bg-secondary/40 py-14">
        <div className="container grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">The curriculum at a glance</h2>
            <p className="mt-2 text-muted-foreground">
              Eleven chapters and thirteen labs, all seeded on this site and searchable with
              <Search className="mx-1 inline h-3.5 w-3.5 -translate-y-0.5" aria-hidden />
              <kbd className="rounded border bg-card px-1 text-xs">⌘K</kbd>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Random variables", "PMF · PDF · CDF", "E & Var", "Poisson", "Gaussian integral", "Normal", "CLT", "distkit", "Testing", "CLI & reporting", "Decision guide", "Case studies"].map((t) => (
                <Badge key={t} variant="outline">{t}</Badge>
              ))}
            </div>
            <Button asChild className="mt-6" variant="outline">
              <Link to="/tutorials">
                Browse the tutorial series <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Series roadmap</CardTitle>
              <CardDescription>Each part ends with a milestone you can verify in a terminal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {TUTORIALS.slice(1, 8).map((t) => (
                <Link
                  key={t.id}
                  to={`/tutorials/${t.id}`}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-secondary"
                >
                  <span className="truncate font-medium">{t.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
