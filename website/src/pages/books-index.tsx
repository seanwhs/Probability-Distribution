import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Download, ListChecks } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BOOKS, getBook } from "@/lib/content";
import { checkboxStats, isRead } from "@/lib/progress";
import { withBase } from "@/lib/base";

export function BooksIndexPage() {
  const { bookId } = useParams();
  const book = getBook(bookId);

  const list = book ? [book] : BOOKS;

  return (
    <div className="container py-10">
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">The Books</h1>
        <p className="mt-2 text-muted-foreground">
          Both books are complete, seeded here chapter by chapter, and downloadable as polished PDFs.
          Workbook checklists are interactive — your ticks persist in this browser.
        </p>
      </header>

      <div className="grid gap-8">
        {list.map((b) => {
          const readCount = b.sections.filter((s) => isRead(`${b.id}/${s.id}`)).length;
          return (
            <Card key={b.id} className="overflow-hidden">
              <div className="h-1.5 w-full" style={{ backgroundColor: b.accent }} />
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{b.id === "main" ? "Book 1" : "Book 2"}</Badge>
                  <Badge variant="outline">Draft Edition</Badge>
                  <Badge variant="outline">
                    {readCount}/{b.sections.length} sections read
                  </Badge>
                </div>
                <CardTitle className="text-xl">{b.title}</CardTitle>
                <CardDescription>{b.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link to={`/books/${b.id}/${b.sections[0].id}`}>
                      <BookOpen className="h-4 w-4" aria-hidden /> Read online
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={withBase(b.pdfFile)} download>
                      <Download className="h-4 w-4" aria-hidden /> PDF ({b.id === "main" ? "52" : "45"} pages)
                    </a>
                  </Button>
                </div>
                <ol className="grid gap-1 sm:grid-cols-2">
                  {b.sections.map((s) => {
                    const stats = checkboxStats(b.id, s.id);
                    const done = isRead(`${b.id}/${s.id}`);
                    return (
                      <li key={s.id}>
                        <Link
                          to={`/books/${b.id}/${s.id}`}
                          className="group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-secondary"
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                          ) : stats.total > 0 ? (
                            <ListChecks className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                          ) : (
                            <span className="h-4 w-4 shrink-0 rounded-full border border-input" aria-hidden />
                          )}
                          <span className="truncate text-muted-foreground group-hover:text-foreground">{s.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Prefer print? Both PDFs are typeset from the same source as this site — derivations, figures,
        cartoons, and answer keys included. Continue to the{" "}
        <Link to="/tutorials" className="font-medium text-primary underline underline-offset-4">
          tutorial series <ArrowRight className="inline h-3.5 w-3.5" aria-hidden />
        </Link>{" "}
        when you want to build rather than read.
      </p>
    </div>
  );
}
