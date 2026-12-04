import { get } from "@vercel/blob";
import { isAdminAuthorized } from "../../lib/adminAuth";

/**
 * GET /admin/file?path=requests/... streams a private attachment (a voice
 * note) to a signed-in admin. Only files under requests/ are served.
 */
function gone() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: Request) {
  if (!isAdminAuthorized(request.headers.get("authorization"))) return gone();

  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!/^requests\/[\w./-]+$/.test(path) || path.includes("..") || path.endsWith(".json")) return gone();

  const result = await get(path, { access: "private" });
  if (!result || result.statusCode !== 200) return gone();

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Content-Length": String(result.blob.size),
      "Content-Disposition": `inline; filename="${path.split("/").pop()}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
