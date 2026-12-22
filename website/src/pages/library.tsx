import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Film, Image as ImageIcon, Link2, NotebookPen, Trash2, Upload, UploadCloud } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Separator, Textarea } from "@/components/ui/controls";
import {
  addItem,
  exportManifest,
  getBlobUrl,
  importManifest,
  listItems,
  removeItem,
  type LibraryItemMeta,
  type LibraryKind,
} from "@/lib/db";

const KINDS: { value: LibraryKind; label: string; Icon: typeof FileText; accept?: string }[] = [
  { value: "book", label: "Book (.docx / .pdf)", Icon: FileText, accept: ".docx,.pdf,.epub" },
  { value: "doc", label: "Doc (.md / .txt)", Icon: NotebookPen, accept: ".md,.txt,.markdown" },
  { value: "comic", label: "Comic (image)", Icon: ImageIcon, accept: "image/*" },
  { value: "video", label: "Video (.mp4 or link)", Icon: Film, accept: "video/mp4" },
  { value: "story", label: "Story (text)", Icon: NotebookPen, accept: ".txt,.md" },
];

const SEEDED: LibraryItemMeta[] = [
  {
    id: "seed-main-book",
    title: "Main Book (site edition)",
    kind: "book",
    description: "Probability Distributions Masterclass — the complete online edition with figures and derivations.",
    tags: ["poisson", "normal", "derivations"],
    addedAt: "2026-01-01T00:00:00.000Z",
    url: "/books/main/part-00",
  },
  {
    id: "seed-workbook",
    title: "Companion Workbook (site edition)",
    kind: "book",
    description: "Labs, debugging challenges, worksheets, and answer keys with interactive checklists.",
    tags: ["labs", "answer keys"],
    addedAt: "2026-01-01T00:00:00.000Z",
    url: "/books/workbook/lab-00",
  },
  {
    id: "seed-tutorial",
    title: "distkit Tutorial Series",
    kind: "doc",
    description: "Eight-part engineering series that builds the toolkit end to end.",
    tags: ["python", "testing", "ci"],
    addedAt: "2026-01-01T00:00:00.000Z",
    url: "/tutorials/part-00",
  },
  {
    id: "seed-comic",
    title: "Galton board cartoon",
    kind: "comic",
    description: "The course in one picture — many small yes/no steps building a bell curve.",
    tags: ["galton", "binomial"],
    addedAt: "2026-01-01T00:00:00.000Z",
    url: "content/assets/cartoon-galton.png",
  },
];

export function LibraryPage() {
  const [items, setItems] = useState<LibraryItemMeta[]>([]);
  const [filter, setFilter] = useState<"all" | LibraryKind>("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<LibraryKind>("book");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const manifestRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    setItems(await listItems());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const all = [...items, ...SEEDED.filter((s) => !items.some((i) => i.id === s.id))];
    const q = query.trim().toLowerCase();
    return all
      .filter((i) => filter === "all" || i.kind === filter)
      .filter((i) => !q || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.tags.some((t) => t.includes(q)));
  }, [items, filter, query]);

  const submit = async () => {
    if (!title.trim()) {
      setMessage("Give the item a title first.");
      return;
    }
    const file = fileRef.current?.files?.[0];
    if (!file && !linkUrl.trim()) {
      setMessage("Attach a file or provide a link.");
      return;
    }
    await addItem(
      {
        title: title.trim(),
        kind,
        description: description.trim(),
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        fileName: file ? file.name : undefined,
        mimeType: file ? file.type || undefined : undefined,
        sizeBytes: file ? file.size : undefined,
        url: linkUrl.trim() || undefined,
      },
      file,
    );
    setTitle("");
    setDescription("");
    setTags("");
    setLinkUrl("");
    if (fileRef.current) fileRef.current.value = "";
    setMessage("Added to your library (stored in this browser's IndexedDB).");
    await refresh();
  };

  const downloadManifest = async () => {
    const manifest = await exportManifest();
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "library-manifest.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setMessage("Manifest exported — commit it to the repo to share your collection.");
  };

  const onImportFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const added = await importManifest(parsed);
      setMessage(`Manifest imported — ${added} new item(s) merged.`);
      await refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Import failed.");
    }
  };

  return (
    <div className="container py-10">
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Library &amp; Uploader</h1>
        <p className="mt-2 text-muted-foreground">
          Upload and categorise books, docs, comics, videos, and stories. Everything you add persists in
          this browser (IndexedDB), and the whole collection exports as a JSON manifest you can commit
          back to the repository.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* uploader */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UploadCloud className="h-4 w-4 text-primary" aria-hidden /> Add an item
            </CardTitle>
            <CardDescription>Files stay on this device; links can point anywhere.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="lib-title">Title</Label>
              <Input id="lib-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Lecture notes: CLT" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lib-kind">Category</Label>
              <Select id="lib-kind" value={kind} onChange={(e) => setKind(e.target.value as LibraryKind)}>
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>{k.label}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="lib-desc">Description</Label>
              <Textarea id="lib-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this, and why is it worth keeping?" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lib-tags">Tags (comma-separated)</Label>
              <Input id="lib-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="clt, simulation, homework" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lib-file">File</Label>
              <input
                id="lib-file"
                ref={fileRef}
                type="file"
                accept=".docx,.pdf,.epub,.md,.txt,.markdown,image/*,video/mp4"
                className="w-full rounded-md border border-input bg-card p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lib-url">…or a link</Label>
              <Input id="lib-url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://… or a video page" />
            </div>
            <Button className="w-full" onClick={submit}>
              <Upload className="h-4 w-4" aria-hidden /> Add to library
            </Button>
            {message && <p className="text-xs text-muted-foreground" role="status">{message}</p>}
            <Separator className="my-2" />
            <div className="flex flex-col gap-2">
              <Button variant="outline" size="sm" onClick={downloadManifest}>
                <Download className="h-4 w-4" aria-hidden /> Export JSON manifest
              </Button>
              <Button variant="outline" size="sm" onClick={() => manifestRef.current?.click()}>
                <Upload className="h-4 w-4" aria-hidden /> Import JSON manifest
              </Button>
              <input
                ref={manifestRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onImportFile(f);
                  e.target.value = "";
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* collection */}
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title, description, or tag…"
              className="max-w-xs"
              aria-label="Filter library"
            />
            {(["all", "book", "doc", "comic", "video", "story"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  filter === k ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Nothing matches this filter yet — add something on the left.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((item) => (
                <LibraryCard key={item.id} item={item} seeded={SEEDED.some((s) => s.id === item.id)} onRemove={refresh} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LibraryCard({ item, seeded, onRemove }: { item: LibraryItemMeta; seeded: boolean; onRemove: () => void }) {
  const KindIcon = KINDS.find((k) => k.value === item.kind)?.Icon ?? FileText;
  const [url, setUrl] = useState<string | undefined>(item.url);

  useEffect(() => {
    let cancelled = false;
    if (!item.url && item.fileName) {
      void getBlobUrl(item).then((u) => {
        if (!cancelled) setUrl(u);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [item]);

  const remove = async () => {
    await removeItem(item.id);
    onRemove();
  };

  const isImage = item.kind === "comic";
  const isVideo = item.kind === "video" && (item.fileName?.endsWith(".mp4") ?? false);

  return (
    <Card className="flex flex-col overflow-hidden">
      {isImage && url ? (
        <img src={url} alt={item.title} className="max-h-44 w-full object-cover" />
      ) : isVideo && url ? (
        <video src={url} controls className="max-h-44 w-full bg-black" />
      ) : null}
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
            <KindIcon className="h-4 w-4" aria-hidden />
          </span>
          <CardTitle className="text-sm leading-snug">{item.title}</CardTitle>
        </div>
        <CardDescription className="line-clamp-2 pt-1">{item.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto space-y-2">
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline" className="capitalize">{item.kind}</Badge>
          {item.tags.map((t) => (
            <Badge key={t} variant="secondary">{t}</Badge>
          ))}
          {seeded && <Badge variant="outline">seeded</Badge>}
        </div>
        <div className="flex items-center justify-between">
          {url ? (
            <a
              href={url}
              target={url.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden /> Open
            </a>
          ) : (
            <span className="text-xs text-muted-foreground">{item.fileName ?? "no file"}</span>
          )}
          {!seeded && (
            <button
              onClick={remove}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
              aria-label={`Remove ${item.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
