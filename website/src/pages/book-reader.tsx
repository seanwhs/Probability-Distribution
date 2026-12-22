import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, ListTree } from "lucide-react";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/controls";
import { MarkdownRenderer } from "@/components/md-renderer";
import { getBook, type ContentSection } from "@/lib/content";
import { useDocument } from "@/lib/use-document";
import { checkboxStats, isRead, setRead } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { withBase } from "@/lib/base";

export function BookReaderPage() {
  const { bookId, sectionId } = useParams();
  const book = getBook(bookId);
  const [navOpen, setNavOpen] = useState(false);

  const section: ContentSection | undefined = book?.sections.find((s) => s.id === sectionId);

  const md = useDocument(book && section ? `content/books/${book.id}/${section.file}` : null);
  const readKey = book && section ? `${book.id}/${section.id}` : "";
  const stats = useMemo(
    () => (book && section ? checkboxStats(book.id, section.id) : { done: 0, total: 0 }),
    // recompute on every render of the reader: cheap and always fresh
    [book, section, md],
  );

  if (!book || !section) {
    return (
      <div className="container py-16 text-center">
        <p className="text-lg font-semibold">Section not found.</p>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/books">Back to the books</Link>
        </Button>
      </div>
    );
  }

  const index = book.sections.findIndex((s) => s.id === section.id);
  const prev = index > 0 ? book.sections[index - 1] : undefined;
  const next = index < book.sections.length - 1 ? book.sections[index + 1] : undefined;
  const completed = isRead(readKey);

  return (
    <div className="container px-4 py-8 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link to="/books">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All books
          </Link>
        </Button>
        <Badge variant="secondary">{book.shortTitle}</Badge>
        <Badge variant="outline">Draft Edition</Badge>
        <Button asChild variant="outline" size="sm" className="ml-auto">
          <a href={withBase(book.pdfFile)} download>
            Download PDF
          </a>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* chapter navigation */}
        <aside className={navOpen ? "block" : "hidden lg:block"}>
          <Card className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto p-3">
            <p className="mb-2 flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <ListTree className="h-4 w-4" aria-hidden /> Chapters
            </p>
            <nav className="space-y-0.5" aria-label="Chapters">
              {book.sections.map((s) => (
                <Link
                  key={s.id}
                  to={`/books/${book.id}/${s.id}`}
                  className={cn(
                    "block rounded-md px-2 py-1.5 text-[0.82rem] leading-snug transition-colors",
                    s.id === section.id
                      ? "bg-secondary font-semibold text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  {s.title}
                </Link>
              ))}
            </nav>
          </Card>
        </aside>

        {/* content */}
        <article className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setNavOpen((v) => !v)}>
              <ListTree className="h-4 w-4" aria-hidden /> Chapters
            </Button>
            {stats.total > 0 && (
              <div className="flex min-w-[180px] flex-1 items-center gap-3">
                <Progress value={(stats.done / stats.total) * 100} className="flex-1" />
                <span className="text-xs font-medium text-muted-foreground">
                  {stats.done}/{stats.total} checks
                </span>
              </div>
            )}
            <Button
              variant={completed ? "secondary" : "outline"}
              size="sm"
              onClick={() => setRead(readKey, !completed)}
            >
              <CheckCircle2 className={cn("h-4 w-4", completed && "text-primary")} aria-hidden />
              {completed ? "Marked as read" : "Mark as read"}
            </Button>
          </div>

          {md.loading && <p className="animate-pulse text-sm text-muted-foreground">Loading chapter…</p>}
          {md.error && <p className="text-sm text-destructive">{md.error.message}</p>}
          {md.text && (
            <>
              <MarkdownRenderer markdown={md.text} renderKey={`${book.id}/${section.id}`} />
              <nav className="mt-10 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-between" aria-label="Pagination">
                {prev ? (
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/books/${book.id}/${prev.id}`}>
                      <ArrowLeft className="h-4 w-4" aria-hidden /> {prev.title}
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
                {next ? (
                  <Button asChild variant="outline" size="sm" className="sm:ml-auto">
                    <Link to={`/books/${book.id}/${next.id}`}>
                      {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
              </nav>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
