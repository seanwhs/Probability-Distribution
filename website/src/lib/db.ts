/**
 * Library persistence: uploaded items live in IndexedDB (survives reloads),
 * and the whole collection can be exported/imported as a JSON manifest that
 * can be committed back to the repository's seeded content.
 */

import { get, set, del, keys } from "idb-keyval";

export type LibraryKind = "book" | "doc" | "comic" | "video" | "story";

export interface LibraryItemMeta {
  id: string;
  title: string;
  kind: LibraryKind;
  description: string;
  tags: string[];
  /** File name when the item carries a blob; undefined for link items. */
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  addedAt: string;
  /** External URL for link-type items (e.g. a video link). */
  url?: string;
}

const META_KEY = "library:manifest";
const BLOB_PREFIX = "library:blob:";

export async function listItems(): Promise<LibraryItemMeta[]> {
  const stored = await get<LibraryItemMeta[]>(META_KEY);
  return stored ?? [];
}

async function saveItems(items: LibraryItemMeta[]): Promise<void> {
  await set(META_KEY, items);
}

export async function addItem(meta: Omit<LibraryItemMeta, "id" | "addedAt">, blob?: Blob): Promise<LibraryItemMeta> {
  const item: LibraryItemMeta = {
    ...meta,
    id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    addedAt: new Date().toISOString(),
  };
  if (blob) await set(`${BLOB_PREFIX}${item.id}`, blob);
  const items = await listItems();
  await saveItems([item, ...items]);
  return item;
}

export async function removeItem(id: string): Promise<void> {
  await del(`${BLOB_PREFIX}${id}`);
  await saveItems((await listItems()).filter((i) => i.id !== id));
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  return get<Blob>(`${BLOB_PREFIX}${id}`);
}

/** Object URLs are cached per id so lists render without re-reading blobs. */
const urlCache = new Map<string, string>();

export async function getBlobUrl(item: LibraryItemMeta): Promise<string | undefined> {
  if (item.url) return item.url;
  if (!item.fileName) return undefined;
  const cached = urlCache.get(item.id);
  if (cached) return cached;
  const blob = await getBlob(item.id);
  if (!blob) return undefined;
  const url = URL.createObjectURL(blob);
  urlCache.set(item.id, url);
  return url;
}

export interface LibraryManifest {
  format: "pdc-library-manifest";
  version: 1;
  exportedAt: string;
  items: LibraryItemMeta[];
}

/** Metadata-only manifest; blobs stay in IndexedDB (import re-links them). */
export async function exportManifest(): Promise<LibraryManifest> {
  return {
    format: "pdc-library-manifest",
    version: 1,
    exportedAt: new Date().toISOString(),
    items: await listItems(),
  };
}

export async function importManifest(manifest: LibraryManifest): Promise<number> {
  if (manifest?.format !== "pdc-library-manifest" || !Array.isArray(manifest.items)) {
    throw new Error("Not a valid library manifest (expected format 'pdc-library-manifest').");
  }
  const existing = await listItems();
  const existingIds = new Set(existing.map((i) => i.id));
  const merged = [...manifest.items.filter((i) => i && i.id && !existingIds.has(i.id)), ...existing];
  await saveItems(merged);
  return merged.length - existing.length;
}

/** Remove every stored blob that is not referenced by the manifest. */
export async function pruneOrphanBlobs(): Promise<number> {
  const live = new Set((await listItems()).map((i) => `${BLOB_PREFIX}${i.id}`));
  const all = await keys();
  let removed = 0;
  for (const key of all) {
    const asString = String(key);
    if (asString.startsWith(BLOB_PREFIX) && !live.has(asString)) {
      await del(key);
      removed += 1;
    }
  }
  return removed;
}
