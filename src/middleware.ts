import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/billing", "/playstations", "/tvs", "/products", "/transactions", "/saldo", "/settings"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p) || pathname === p);
  const isLogin = pathname === "/login";

  // Cookie check: we can't verify JWT here without secret in edge, so we only redirect based on path.
  // Actual auth check is in layout/page via getSession().
  if (isLogin) {
    return NextResponse.next();
  }
  if (isProtected) {
    const sessionCookie = request.cookies.get("rental_ps_session");
    if (!sessionCookie?.value) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/billing/:path*", "/playstations/:path*", "/tvs/:path*", "/products/:path*", "/transactions/:path*", "/saldo/:path*", "/settings/:path*", "/login"],
};
