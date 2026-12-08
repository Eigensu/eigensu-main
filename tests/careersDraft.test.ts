import { test } from "node:test";
import assert from "node:assert/strict";
import { DRAFT_KEY, DRAFT_TTL_MS, clearDraft, loadDraft, saveDraft } from "../app/lib/careersDraft";

function memoryStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
}

const EMPTY = { role: "fullstack", name: "", aiTools: [] as string[], answers: { project: "", agentic: "" } };

test("saves and restores text answers and the step", () => {
  const s = memoryStore();
  const form = { ...EMPTY, name: "Asha", aiTools: ["Cursor"], answers: { project: "A long answer", agentic: "" } };
  saveDraft(form, 2, EMPTY, 1000, s);
  const d = loadDraft(EMPTY, 2000, s);
  assert.deepEqual(d, { form, step: 2, savedAt: 1000 });
});

test("an untouched form is not stored", () => {
  const s = memoryStore();
  saveDraft({ ...EMPTY, role: "open" }, 1, EMPTY, 1000, s);
  assert.equal(s.m.has(DRAFT_KEY), false);
});

test("drafts older than 30 days are dropped", () => {
  const s = memoryStore();
  saveDraft({ ...EMPTY, name: "Asha" }, 1, EMPTY, 0, s);
  assert.equal(loadDraft(EMPTY, DRAFT_TTL_MS + 1, s), null);
  assert.equal(s.m.has(DRAFT_KEY), false);
});

test("unknown or wrongly typed fields are ignored, missing ones filled", () => {
  const s = memoryStore();
  s.setItem(DRAFT_KEY, JSON.stringify({ savedAt: 1, step: 7, form: { name: "Asha", evil: "x", aiTools: ["A", 3], answers: { project: 5 } } }));
  const d = loadDraft(EMPTY, 2, s)!;
  assert.deepEqual(d.form, { role: "fullstack", name: "Asha", aiTools: ["A"], answers: { project: "", agentic: "" } });
  assert.equal(d.step, 1);
});

test("broken JSON and clearDraft are handled", () => {
  const s = memoryStore();
  s.setItem(DRAFT_KEY, "{nope");
  assert.equal(loadDraft(EMPTY, 1, s), null);
  saveDraft({ ...EMPTY, name: "Asha" }, 1, EMPTY, 1, s);
  clearDraft(s);
  assert.equal(s.m.has(DRAFT_KEY), false);
});
