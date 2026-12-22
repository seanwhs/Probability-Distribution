/**
 * The seeded content registry: the full curriculum (both books + the whole
 * tutorial series) lives in /public/content as Markdown and is fetched at
 * runtime, so the site is readable end-to-end without leaving the page.
 */

import { withBase } from "./base";

export type BookId = "main" | "workbook";

export interface ContentSection {
  /** Stable id used in routes, e.g. "part-02". */
  id: string;
  file: string;
  title: string;
  /** Number of first-level section, for ordering display badges. */
  order: number;
}

export interface BookInfo {
  id: BookId;
  title: string;
  shortTitle: string;
  description: string;
  pdfFile: string;
  accent: string;
  sections: ContentSection[];
}

export interface TutorialInfo {
  id: string;
  file: string;
  title: string;
  order: number;
}

const MAIN_SECTIONS: ContentSection[] = [
  { id: "about", file: "about.md", title: "About the Author", order: 0 },
  { id: "howto", file: "howto.md", title: "How to Read This Book", order: 1 },
  { id: "part-00", file: "part-00.md", title: "Part 0 — Introduction & Blueprint Orientation", order: 2 },
  { id: "part-01", file: "part-01.md", title: "Part 1 — Foundations of Probability", order: 3 },
  { id: "part-02", file: "part-02.md", title: "Part 2 — The Poisson Distribution", order: 4 },
  { id: "part-03", file: "part-03.md", title: "Part 3 — Solving Integrals: The Calculus Toolkit", order: 5 },
  { id: "part-04", file: "part-04.md", title: "Part 4 — The Normal Distribution", order: 6 },
  { id: "part-05", file: "part-05.md", title: "Part 5 — Implementations, Sampling & Code", order: 7 },
  { id: "part-06", file: "part-06.md", title: "Part 6 — Deep Dive & Reference", order: 8 },
  { id: "appendix-a", file: "appendix-a.md", title: "Appendix A — Broader Families & Decision Guide", order: 9 },
  { id: "appendix-b", file: "appendix-b.md", title: "Appendix B — Real-World Case Studies & Capstone", order: 10 },
];

const WORKBOOK_SECTIONS: ContentSection[] = [
  { id: "about", file: "about.md", title: "About the Author & How to Use", order: 0 },
  { id: "howto", file: "howto.md", title: "How to Use This Workbook", order: 1 },
  { id: "lab-00", file: "lab-00.md", title: "Lab 0 — Orientation & Baseline", order: 2 },
  { id: "lab-01", file: "lab-01.md", title: "Lab 1 — Probability Foundations Drills", order: 3 },
  { id: "lab-02", file: "lab-02.md", title: "Lab 2 — Random Variables by Hand", order: 4 },
  { id: "lab-03", file: "lab-03.md", title: "Lab 3 — The Poisson Lab: Pricing an Alert Queue", order: 5 },
  { id: "lab-04", file: "lab-04.md", title: "Lab 4 — Integrals & the Gaussian Toolkit", order: 6 },
  { id: "lab-05", file: "lab-05.md", title: "Lab 5 — The Normal Lab: Rice Bags & Error Bars", order: 7 },
  { id: "lab-06", file: "lab-06.md", title: "Lab 6 — Build & Verify distkit", order: 8 },
  { id: "lab-07", file: "lab-07.md", title: "Lab 7 — Simulation & the Central Limit Theorem", order: 9 },
  { id: "lab-08", file: "lab-08.md", title: "Lab 8 — Choosing a Distribution: The Model Card", order: 10 },
  { id: "lab-09", file: "lab-09.md", title: "Lab 9 — Capstone: A 30-Day Count Study", order: 11 },
  { id: "answer-keys", file: "answer-keys.md", title: "Answer Keys (complete, worked)", order: 12 },
];

export const BOOKS: BookInfo[] = [
  {
    id: "main",
    title: "Probability Distributions Masterclass",
    shortTitle: "Main Book",
    description:
      "From first principles to running code: Poisson and Normal, derived line by line and verified by simulation. Includes foundations, the calculus toolkit, implementations, deep-dive proofs, and case studies.",
    pdfFile: "downloads/main-book.pdf",
    accent: "#0e7490",
    sections: MAIN_SECTIONS,
  },
  {
    id: "workbook",
    title: "The Distribution Lab — Companion Workbook",
    shortTitle: "Companion Workbook",
    description:
      "Hands-on labs with debugging challenges, architecture worksheets, checklists, self-assessment rubrics — and complete worked answer keys for every exercise.",
    pdfFile: "downloads/companion-workbook.pdf",
    accent: "#15857a",
    sections: WORKBOOK_SECTIONS,
  },
];

export const TUTORIALS: TutorialInfo[] = [
  { id: "part-00", file: "part-00-introduction.md", title: "Part 0 — Introduction, Architecture & Setup", order: 0 },
  { id: "part-01", file: "part-01-project-setup-and-core-abstractions.md", title: "Part 1 — Project Setup & Core Abstractions", order: 1 },
  { id: "part-02", file: "part-02-the-poisson-distribution.md", title: "Part 2 — The Poisson Distribution", order: 2 },
  { id: "part-03", file: "part-03-the-normal-distribution.md", title: "Part 3 — The Normal Distribution", order: 3 },
  { id: "part-04", file: "part-04-sampling-and-the-moments-service.md", title: "Part 4 — Sampling & the Moments Service", order: 4 },
  { id: "part-05", file: "part-05-testing-deep-dive.md", title: "Part 5 — Testing Deep Dive", order: 5 },
  { id: "part-06", file: "part-06-cli-and-report-generator.md", title: "Part 6 — CLI & Report Generator", order: 6 },
  { id: "part-07", file: "part-07-packaging-ci-and-capstone.md", title: "Part 7 — Packaging, CI & Capstone", order: 7 },
];

export function getBook(id: string | undefined): BookInfo | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function getTutorial(id: string | undefined): TutorialInfo | undefined {
  return TUTORIALS.find((t) => t.id === id);
}

/** Fetch a seeded markdown document as text. */
export async function fetchMarkdown(path: string): Promise<string> {
  const res = await fetch(withBase(path));
  if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
  return res.text();
}

export function bookSectionUrl(book: BookId, section: string): string {
  return `/books/${book}/${section}`;
}

/* ---------------- search index ---------------- */

export interface SearchHit {
  kind: "book" | "tutorial";
  containerId: string;
  containerTitle: string;
  sectionId: string;
  sectionTitle: string;
  url: string;
  snippet: string;
}

interface IndexedDoc {
  hit: Omit<SearchHit, "snippet">;
  text: string;
}

let indexPromise: Promise<IndexedDoc[]> | null = null;

async function buildIndex(): Promise<IndexedDoc[]> {
  const docs: IndexedDoc[] = [];

  const addDocs = async (
    kind: "book" | "tutorial",
    containerId: string,
    containerTitle: string,
    baseUrl: string,
    sections: { id: string; title: string; file: string }[],
  ) => {
    for (const s of sections) {
      try {
        const md = await fetchMarkdown(`${baseUrl}${s.file}`);
        const plain = md
          .replace(/```[\s\S]*?```/g, " ")
          .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
          .replace(/\$\$[\s\S]*?\$\$/g, " ")
          .replace(/[#>*`|\-[\]]/g, " ")
          .replace(/\s+/g, " ")
          .toLowerCase();
        docs.push({
          hit: {
            kind,
            containerId,
            containerTitle,
            sectionId: s.id,
            sectionTitle: s.title,
            url:
              kind === "book"
                ? `/books/${containerId}/${s.id}`
                : `/tutorials/${s.id}`,
          },
          text: `${s.title.toLowerCase()} ${plain}`,
        });
      } catch {
        // a missing seeded file should never break search; skip quietly
      }
    }
  };

  await addDocs("book", "main", BOOKS[0].shortTitle, "content/books/main/", MAIN_SECTIONS);
  await addDocs("book", "workbook", BOOKS[1].shortTitle, "content/books/workbook/", WORKBOOK_SECTIONS);
  await addDocs("tutorial", "series", "Tutorial Series", "content/tutorials/", TUTORIALS);
  return docs;
}

export function getSearchIndex(): Promise<IndexedDoc[]> {
  if (!indexPromise) indexPromise = buildIndex();
  return indexPromise;
}

export async function search(query: string, limit = 12): Promise<SearchHit[]> {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const docs = await getSearchIndex();
  const scored: { hit: SearchHit; score: number }[] = [];
  for (const doc of docs) {
    let score = 0;
    for (const term of terms) {
      const first = doc.text.indexOf(term);
      if (first === -1) {
        score = -1;
        break;
      }
      score += 1 + Math.min(first / 4000, 1); // earlier matches score higher
    }
    if (score > 0) {
      const pos = doc.text.indexOf(terms[0]);
      const snippet =
        pos >= 0
          ? doc.text.slice(Math.max(0, pos - 60), pos + 120).trim()
          : doc.text.slice(0, 140);
      scored.push({ hit: { ...doc.hit, snippet }, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.hit);
}
