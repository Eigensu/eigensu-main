/**
 * Saves the job application as a draft in the visitor's own browser, so a
 * reload (for example after switching apps on a phone) doesn't lose their
 * answers. Only text and choices are kept, on this device, for 30 days.
 * The draft is cleared once the application is sent.
 */

export const DRAFT_KEY = "careers-draft.v1";
export const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type Draft<T> = { form: T; step: 1 | 2; savedAt: number };

function storage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // Storage can be blocked (private mode, settings).
  }
}

/** Copies only the keys `empty` knows about, with the same value types. */
function mergeInto<T>(empty: T, saved: unknown): T {
  if (Array.isArray(empty)) {
    return (Array.isArray(saved) ? saved.filter((v) => typeof v === "string") : empty) as T;
  }
  if (empty && typeof empty === "object") {
    const src = saved && typeof saved === "object" && !Array.isArray(saved) ? (saved as Record<string, unknown>) : {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(empty as Record<string, unknown>)) out[k] = mergeInto(v, src[k]);
    return out as T;
  }
  return (typeof saved === typeof empty ? saved : empty) as T;
}

/** True when nothing differs from the empty form, apart from the role. */
export function isBlank<T extends { role: string }>(form: T, empty: T): boolean {
  return JSON.stringify({ ...form, role: "" }) === JSON.stringify({ ...empty, role: "" });
}

export function loadDraft<T extends { role: string }>(empty: T, now = Date.now(), store = storage()): Draft<T> | null {
  if (!store) return null;
  try {
    const raw = store.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft<unknown>>;
    if (typeof parsed.savedAt !== "number" || now - parsed.savedAt > DRAFT_TTL_MS) {
      store.removeItem(DRAFT_KEY);
      return null;
    }
    const form = mergeInto(empty, parsed.form);
    if (isBlank(form, empty)) return null;
    return { form, step: parsed.step === 2 ? 2 : 1, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

export function saveDraft<T extends { role: string }>(form: T, step: 1 | 2, empty: T, now = Date.now(), store = storage()): void {
  if (!store) return;
  try {
    if (isBlank(form, empty)) store.removeItem(DRAFT_KEY);
    else store.setItem(DRAFT_KEY, JSON.stringify({ form, step, savedAt: now } satisfies Draft<T>));
  } catch {
    // Full or blocked storage: the form still works, just without a draft.
  }
}

export function clearDraft(store = storage()): void {
  try {
    store?.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
