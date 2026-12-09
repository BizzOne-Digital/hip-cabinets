import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast redirect for visitors without a session cookie. This is a convenience only:
 * every admin page and API route re-validates the session on the server.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.has("hip_admin_session")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
