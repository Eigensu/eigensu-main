import { get, list } from "@vercel/blob";
import type { Application } from "./careers";
import type { StoredRequest } from "./requests";

/**
 * Reads job applications (applications/<date>/<id>.json) and custom requests
 * (requests/<date>/<id>.json) back out of the private Blob store for /admin.
 */

const MAX_RECORDS = 300;

export type Loaded<T> = { records: T[]; total: number; failed: number };

async function listJson(prefix: string) {
  const blobs: { pathname: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) if (b.pathname.endsWith(".json")) blobs.push(b);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
}

async function readJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text()) as T;
}

async function load<T extends { receivedAt: string }>(prefix: string): Promise<Loaded<T>> {
  const blobs = await listJson(prefix);
  const newest = blobs.slice(0, MAX_RECORDS);
  const settled = await Promise.allSettled(newest.map((b) => readJson<T>(b.pathname)));
  const records = settled.flatMap((r) => (r.status === "fulfilled" && r.value ? [r.value] : []));
  records.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  return { records, total: blobs.length, failed: newest.length - records.length };
}

export function loadApplications() {
  return load<Application>("applications/");
}

export function loadRequests() {
  return load<StoredRequest>("requests/");
}
