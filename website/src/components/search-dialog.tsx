import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/controls";
import { search, type SearchHit } from "@/lib/content";

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHits([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(async () => {
      const results = await search(query);
      if (!cancelled) {
        setHits(results);
        setLoading(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query]);

  const go = (hit: SearchHit) => {
    onOpenChange(false);
    navigate(hit.url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-2 p-4">
        <DialogTitle className="sr-only">Search the curriculum</DialogTitle>
        <DialogDescription className="sr-only">Search across both books and the tutorial series.</DialogDescription>
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the books and tutorials… (e.g. equidispersion, staffing, CLT)"
            aria-label="Search query"
          />
        </div>
        <div className="max-h-[55vh] overflow-y-auto rounded-md border" role="listbox" aria-label="Search results">
          {query.trim() === "" ? (
            <p className="p-4 text-sm text-muted-foreground">
              Try “Poisson”, “percentile”, “Galton”, “sigma”, “CLT”, “Negative Binomial”…
            </p>
          ) : loading ? (
            <p className="p-4 text-sm text-muted-foreground">Searching…</p>
          ) : hits.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No matches in the seeded curriculum.</p>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.url}
                role="option"
                aria-selected={false}
                onClick={() => go(hit)}
                className="flex w-full items-start gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-secondary"
              >
                {hit.kind === "book" ? (
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                ) : (
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{hit.sectionTitle}</span>
                  <span className="block text-xs text-muted-foreground">{hit.containerTitle}</span>
                  {hit.snippet ? (
                    <span className="mt-1 line-clamp-2 block text-xs text-muted-foreground">…{hit.snippet}…</span>
                  ) : null}
                </span>
              </button>
            ))
          )}
        </div>
        <p className="text-right text-xs text-muted-foreground">Esc to close · Enter selects via click</p>
      </DialogContent>
    </Dialog>
  );
}
