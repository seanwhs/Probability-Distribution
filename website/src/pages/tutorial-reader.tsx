import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/md-renderer";
import { getTutorial, TUTORIALS } from "@/lib/content";
import { useDocument } from "@/lib/use-document";

export function TutorialReaderPage() {
  const { tutorialId } = useParams();
  const tutorial = getTutorial(tutorialId);
  const { text, loading, error } = useDocument(
    tutorial ? `content/tutorials/${tutorial.file}` : null,
  );

  if (!tutorial) {
    return (
      <div className="container py-16 text-center">
        <p className="text-lg font-semibold">Tutorial part not found.</p>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/tutorials">Back to the series</Link>
        </Button>
      </div>
    );
  }

  const index = TUTORIALS.findIndex((t) => t.id === tutorial.id);
  const prev = index > 0 ? TUTORIALS[index - 1] : undefined;
  const next = index < TUTORIALS.length - 1 ? TUTORIALS[index + 1] : undefined;

  return (
    <div className="container flex flex-col gap-6 py-8 lg:flex-row">
      {/* series rail */}
      <aside className="lg:w-64 lg:shrink-0">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-lg border bg-card p-3 shadow-sm">
          <p className="mb-2 px-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Series
          </p>
          <nav className="space-y-0.5" aria-label="Tutorial parts">
            {TUTORIALS.map((t) => (
              <Link
                key={t.id}
                to={`/tutorials/${t.id}`}
                className={`block rounded-md px-2 py-1.5 text-[0.82rem] leading-snug transition-colors ${
                  t.id === tutorial.id
                    ? "bg-secondary font-semibold text-primary"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                Part {t.order} · {t.title.replace(/^Part \d+ — /, "")}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <article className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/tutorials">
              <ArrowLeft className="h-4 w-4" aria-hidden /> All parts
            </Link>
          </Button>
          <Badge variant="outline">Python 3.12 · distkit</Badge>
        </div>

        {loading && <p className="animate-pulse text-sm text-muted-foreground">Loading part…</p>}
        {error && <p className="text-sm text-destructive">{error.message}</p>}
        {text && <MarkdownRenderer markdown={text} renderKey={`tut/${tutorial.id}`} />}

        <nav className="mt-10 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-between" aria-label="Pagination">
          {prev ? (
            <Button asChild variant="outline" size="sm">
              <Link to={`/tutorials/${prev.id}`}>
                <ArrowLeft className="h-4 w-4" aria-hidden /> {prev.title}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild variant="outline" size="sm" className="sm:ml-auto">
              <Link to={`/tutorials/${next.id}`}>
                {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </div>
  );
}
