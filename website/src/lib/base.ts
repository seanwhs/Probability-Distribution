/**
 * Base-path helpers. The app must work when served from "/" (local dev) or
 * from "/<repo-name>/" (GitHub Pages). import.meta.env.BASE_URL is the
 * single source of truth — never hard-code an absolute asset path.
 */

const RAW_BASE = import.meta.env.BASE_URL || "/";

/** Base URL guaranteed to end with exactly one slash. */
export const BASE_URL = RAW_BASE.endsWith("/") ? RAW_BASE : `${RAW_BASE}/`;

/** Resolve a path that is relative to the deployed site root. */
export function withBase(path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  return `${BASE_URL}${clean}`;
}

/** Resolve a seeded content asset (images used by the markdown books). */
export function assetUrl(src: string): string {
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const name = src.split("/").pop() ?? src;
  return withBase(`content/assets/${name}`);
}
