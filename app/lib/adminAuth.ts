import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Password check for the private /admin pages (HTTP Basic auth).
 *
 * Env (server only, add as Sensitive variables in Vercel):
 *   ADMIN_PASSWORD  required. At least 12 characters. While it is missing or
 *                   shorter, /admin answers 404 for everyone.
 *   ADMIN_USER      optional username, defaults to "admin".
 *
 * proxy.ts asks the browser for the password; the admin page and file route
 * check it again themselves, so a gap in the proxy matcher can't expose data.
 */

const MIN_PASSWORD_LENGTH = 12;

export function adminEnabled() {
  return (process.env.ADMIN_PASSWORD ?? "").length >= MIN_PASSWORD_LENGTH;
}

function digest(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time comparison: hashing first makes both buffers the same length. */
function same(a: string, b: string) {
  return timingSafeEqual(digest(a), digest(b));
}

export function isAdminAuthorized(authorization: string | null | undefined) {
  if (!adminEnabled() || !authorization) return false;
  const [scheme, encoded] = authorization.split(" ");
  if (scheme?.toLowerCase() !== "basic" || !encoded) return false;

  let decoded = "";
  try {
    decoded = Buffer.from(encoded, "base64").toString("utf8");
  } catch {
    return false;
  }
  const split = decoded.indexOf(":");
  if (split < 0) return false;

  const user = decoded.slice(0, split);
  const password = decoded.slice(split + 1);
  const userOk = same(user, process.env.ADMIN_USER || "admin");
  const passwordOk = same(password, process.env.ADMIN_PASSWORD ?? "");
  return userOk && passwordOk;
}
