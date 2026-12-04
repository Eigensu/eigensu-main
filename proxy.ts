import { NextResponse, type NextRequest } from "next/server";
import { adminEnabled, isAdminAuthorized } from "./app/lib/adminAuth";

/**
 * Guards /admin with HTTP Basic auth (see app/lib/adminAuth.ts).
 * Every admin response also carries noindex and no-store headers.
 */
const PRIVATE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "private, no-store",
};

export function proxy(request: NextRequest) {
  if (!adminEnabled()) {
    return new NextResponse("Not found", { status: 404, headers: PRIVATE_HEADERS });
  }
  if (!isAdminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Sign in to see this page.", {
      status: 401,
      headers: { ...PRIVATE_HEADERS, "WWW-Authenticate": 'Basic realm="Eigensu admin", charset="UTF-8"' },
    });
  }
  const response = NextResponse.next();
  for (const [key, value] of Object.entries(PRIVATE_HEADERS)) response.headers.set(key, value);
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
