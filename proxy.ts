import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "ggear_session";

const PUBLIC_PATHS = ["/login", "/forgot-password"];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

function isAuthenticated(request: NextRequest): boolean {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return Boolean(token && token.trim().length > 0);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isPublicPath(pathname)) {
    // Redirect already-signed-in admins away from /login back to the dashboard
    if (pathname === "/login" && isAuthenticated(request)) {
      const dashboardUrl = new URL("/", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
    return NextResponse.next();
  }

  if (!isAuthenticated(request)) {
    const loginUrl = new URL("/login", request.url);
    const requestedPath = `${pathname}${search}`;
    if (requestedPath && requestedPath !== "/") {
      loginUrl.searchParams.set("redirect", requestedPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes, including /api/auth/*)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt
     * - public image/asset files
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|images/|.*\\..*).*)",
  ],
};