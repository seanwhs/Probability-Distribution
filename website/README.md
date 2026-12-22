# The Interactive Learning Portal

React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui-style components + React Three Fiber. This folder is **fully self-contained**: you can push it alone to a new repository and GitHub Pages will deploy it unchanged.

## Quick start

```bash
npm ci        # deterministic install from package-lock.json (or: npm install)
npm run dev   # dev server at http://localhost:5173/
```

Production build (type-checks first):

```bash
npm run build           # base "/" — serve from a domain root
npx vite preview        # serve dist/ locally
```

## Deploying to GitHub Pages

The build **must** know the sub-path it will be served under. Two supported flows:

**Monorepo (this repository).** `.github/workflows/deploy-pages.yml` at the repo root injects the base automatically and runs `npm ci`. Just push to `main` and enable Pages (*Settings → Pages → Source: GitHub Actions*).

**Standalone (only this folder, new repo).** Copy everything in this folder into a new repository, keep the included `.github/workflows/deploy-pages.yml` at its root, push, enable Pages the same way. The workflow auto-detects whether `website/package-lock.json` or `package-lock.json` exists and works either way.

Local verification of the prefixed build:

```bash
VITE_BASE=/RepoName/ npm run build
npx serve dist -s
# then visit http://localhost:3000/RepoName/
# (serve -s rewrites deep links to index.html; vite preview also works: `npm run preview`)
```

## Why it will not blank-page

* `vite.config.ts` uses `const base = process.env.VITE_BASE ?? "/"` — the workflow injects `VITE_BASE=/${{ github.event.repository.name }}/`.
* The router is mounted with `<BrowserRouter basename={import.meta.env.BASE_URL}>`.
* Every seeded-content fetch and download link resolves through `import.meta.env.BASE_URL` (`src/lib/base.ts`) — no hard-coded absolute asset paths.
* `dist/404.html` (a copy of `index.html`) plus `.nojekyll` keep client-side routing alive on Pages.

## What is inside

| Route | What it shows |
|---|---|
| `/` | Home: hero, curriculum map, download shortcuts |
| `/books` | Both books; every chapter readable online with interactive workbook checklists |
| `/tutorials` | The eight-part `distkit` engineering series with highlighted code |
| `/game` | The 3-D Galton board laboratory (React Three Fiber) with live stats and a concept quiz |
| `/library` | Uploader & library: books, docs, comics, videos, stories; IndexedDB persistence; JSON manifest export/import |
| `/about` | Author bio and site notes |

All seeded content lives in `public/content/` (books, tutorials, figures, cartoons) and both book PDFs in `public/downloads/` — the same markdown sources the books were typeset from.

## Tech notes

* shadcn/ui-style components are vendored under `src/components/ui/` (Radix primitives + CVA), so there is no generator dependency.
* Math renders with KaTeX; code with highlight.js; markdown with react-markdown + remark-gfm.
* The 3-D lab's physics is a small deterministic simulator in `src/game/physics.ts` — no physics engine dependency.
* `npm run build` runs `tsc -b` first; keep it green.
