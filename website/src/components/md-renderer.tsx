/**
 * Markdown renderer for the seeded curriculum.
 * Handles: GitHub-style callouts (> [!KEY] ...), GFM tables & task lists
 * (interactive, persisted), math ($$...$$ via KaTeX), highlighted code,
 * ASSETS: images, and the tutorials' Status banner.
 */

import { memo, useMemo } from "react";
import type { PluggableList } from "unified";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { Lightbulb, AlertTriangle, KeyRound, CircleHelp, Database, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/base";
import { getCheckbox, setCheckbox } from "@/lib/progress";

const CALLOUT_STYLES: Record<string, { label: string; ring: string; bg: string; text: string; Icon: typeof Info }> = {
  KEY: { label: "Key Concept", ring: "border-cyan-700/40", bg: "bg-cyan-50", text: "text-cyan-900", Icon: KeyRound },
  FOUR: { label: "The Four Questions", ring: "border-violet-500/40", bg: "bg-violet-50", text: "text-violet-900", Icon: CircleHelp },
  NOTE: { label: "Note", ring: "border-sky-500/40", bg: "bg-sky-50", text: "text-sky-900", Icon: Info },
  TIP: { label: "Tip", ring: "border-emerald-600/40", bg: "bg-emerald-50", text: "text-emerald-900", Icon: Lightbulb },
  WARNING: { label: "Warning — Common Pitfall", ring: "border-amber-600/40", bg: "bg-amber-50", text: "text-amber-900", Icon: AlertTriangle },
  SAMPLE: { label: "Sample Data", ring: "border-slate-400/50", bg: "bg-slate-100", text: "text-slate-700", Icon: Database },
};

/* Checkbox index bookkeeping: deterministic per rendered document. */
const checkboxCounters = new Map<string, number>();

function Callout({ type, children }: { type: string; children: React.ReactNode }) {
  const cfg = CALLOUT_STYLES[type] ?? CALLOUT_STYLES.NOTE;
  const { Icon } = cfg;
  return (
    <div className={cn("my-5 rounded-lg border-l-4 p-4", cfg.ring, cfg.bg, cfg.text)} data-callout={type}>
      <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
        <Icon className="h-4 w-4" aria-hidden />
        {cfg.label}
      </p>
      <div className="space-y-2 text-[0.95rem] leading-relaxed text-foreground/90 [&_p]:m-0">{children}</div>
    </div>
  );
}

export interface MarkdownRendererProps {
  markdown: string;
  /** Unique key for persisted interactive state (checkboxes). */
  renderKey: string;
  className?: string;
}

/* remark-math's flow math needs $$ fences on their own lines; the books
 * author single-line display math ($$...$$), so normalise before parsing. */
function normaliseMath(markdown: string): string {
  return markdown.replace(/^\$\$([^$]+?)\$\$\s*$/gm, (_m, body: string) => `$$\n${body.trim()}\n$$`);
}

function MarkdownRendererImpl({ markdown, renderKey, className }: MarkdownRendererProps) {
  // reset the checkbox counter for each new document render
  checkboxCounters.set(renderKey, 0);

  const prepared = useMemo(() => normaliseMath(markdown), [markdown]);
  const remarkPlugins = useMemo(() => [remarkGfm, remarkMath], []);
  const rehypePlugins = useMemo<PluggableList>(() => [rehypeKatex, [rehypeHighlight, { detect: false, ignoreMissing: true }]], []);

  return (
    <div className={cn("max-w-none", className)}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-5 mt-2 border-b pb-2 text-3xl font-bold tracking-tight text-primary">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-10 scroll-mt-24 text-2xl font-bold tracking-tight text-foreground">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-8 text-xl font-semibold text-foreground">{children}</h3>
          ),
          p: ({ children }) => <p className="my-3.5 leading-relaxed text-foreground/90">{children}</p>,
          a: ({ href, children }) => (
            <a href={href} className="font-medium text-primary underline underline-offset-4 hover:text-primary/80">
              {children}
            </a>
          ),
          ul: ({ children }) => <ul className="my-4 list-disc space-y-1.5 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="my-4 list-decimal space-y-1.5 pl-6">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed text-foreground/90">{children}</li>,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lg border">
              <table className="w-full border-collapse text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-primary text-primary-foreground">{children}</thead>,
          th: ({ children }) => (
            <th className="border-b px-3 py-2 text-left font-semibold [&:not(:last-child)]:border-r [&:not(:last-child)]:border-white/20">
              {children}
            </th>
          ),
          td: ({ children }) => <td className="border-b px-3 py-2 align-top">{children}</td>,
          blockquote: ({ children }) => {
            const text = extractText(children);
            const tag = text.match(/^\s*\[!(\w+)\]/);
            if (tag) {
              return <Callout type={tag[1].toUpperCase()}>{children}</Callout>;
            }
            if (text.trim().startsWith("Status:")) {
              const banner = text.trim().replace(/^Status:\s*/, "");
              const [completed, active, next] = banner.split("|").map((s) => s?.trim() ?? "");
              return (
                <div className="my-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border border-primary/30 bg-secondary px-4 py-3 text-sm">
                  {completed && <span className="font-medium text-muted-foreground">{completed}</span>}
                  {active && (
                    <span className="font-semibold text-primary">
                      <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-accent align-middle" />
                      {active}
                    </span>
                  )}
                  {next && <span className="font-medium text-muted-foreground">{next}</span>}
                </div>
              );
            }
            return (
              <blockquote className="my-5 border-l-4 border-border bg-muted/50 px-4 py-2 text-foreground/80">
                {children}
              </blockquote>
            );
          },
          img: ({ src, alt }) => (
            <span className="my-6 block text-center">
              <img
                src={assetUrl(String(src ?? ""))}
                alt={alt ?? ""}
                loading="lazy"
                className="mx-auto max-w-full h-auto rounded-lg border bg-card p-1 shadow-sm"
              />
              {alt ? (
                <span className="mt-2 block text-sm italic text-muted-foreground">Figure. {alt}</span>
              ) : null}
            </span>
          ),
          code: codeRenderer,
          pre: ({ children }) => <div className="my-5">{children}</div>,
          input: (props) => {
            if ((props as { type?: string }).type !== "checkbox") return <input {...props} />;
            const index = checkboxCounters.get(renderKey) ?? 0;
            checkboxCounters.set(renderKey, index + 1);
            const key = `${renderKey}:${index}`;
            return (
              <TaskCheckbox listKey={key} initialChecked={Boolean((props as { checked?: boolean }).checked)} />
            );
          },
        }}
      >
        {prepared}
      </ReactMarkdown>
    </div>
  );
}

/** Recursive text extraction for blockquote detection. */
function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && "props" in (node as { props?: unknown })) {
    return extractText((node as { props: { children?: React.ReactNode } }).props?.children);
  }
  return "";
}

const codeRenderer = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  const isBlock = /language-/.test(className ?? "");
  if (!isBlock) {
    return (
      <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-primary">
        {children}
      </code>
    );
  }
  return (
    <code className={cn("hljs block overflow-x-auto rounded-lg border bg-[#f8fafb] p-4 font-mono text-[0.85rem] leading-relaxed", className)}>
      {children}
    </code>
  );
};

function TaskCheckbox({ listKey, initialChecked }: { listKey: string; initialChecked: boolean }) {
  const checked = getCheckbox(listKey) || initialChecked;
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => setCheckbox(listKey, e.target.checked)}
      className="mr-1 h-4 w-4 translate-y-0.5 cursor-pointer accent-primary"
    />
  );
}

export const MarkdownRenderer = memo(MarkdownRendererImpl);
