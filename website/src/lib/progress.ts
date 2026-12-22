/**
 * Reader progress: workbook checklists and per-section "read" marks are
 * tracked in localStorage so progress survives reloads without any backend.
 */

const KEY = "pdc-progress";

export interface ProgressState {
  /** `${containerId}/${sectionId}:${checkboxIndex}` -> checked */
  checkboxes: Record<string, boolean>;
  /** `${containerId}/${sectionId}` -> completed */
  read: Record<string, boolean>;
}

const empty: ProgressState = { checkboxes: {}, read: {} };

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { checkboxes: parsed.checkboxes ?? {}, read: parsed.read ?? {} };
  } catch {
    return empty;
  }
}

function save(state: ProgressState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent("pdc-progress"));
  } catch {
    // storage disabled (private mode): progress simply does not persist
  }
}

export function getCheckbox(key: string): boolean {
  return loadProgress().checkboxes[key] ?? false;
}

export function setCheckbox(key: string, value: boolean): void {
  const state = loadProgress();
  state.checkboxes[key] = value;
  save(state);
}

export function isRead(key: string): boolean {
  return loadProgress().read[key] ?? false;
}

export function setRead(key: string, value: boolean): void {
  const state = loadProgress();
  state.read[key] = value;
  save(state);
}

/** Count checked vs total checkboxes under one section. */
export function checkboxStats(containerId: string, sectionId: string): { done: number; total: number } {
  const state = loadProgress();
  const prefix = `${containerId}/${sectionId}:`;
  let done = 0;
  let total = 0;
  for (const [k, v] of Object.entries(state.checkboxes)) {
    if (k.startsWith(prefix)) {
      total += 1;
      if (v) done += 1;
    }
  }
  return { done, total };
}
