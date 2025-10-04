// middleware.ts
import { NextResponse, NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const userType = request.cookies.get("userType")?.value; // e.g. "admin" or "user"
  const pathname = request.nextUrl.pathname;

  console.log({ token, userType, pathname });

  // Protected dashboard (only need token)
  if (pathname.startsWith("/dashboard") && !token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protected admin (must be admin)
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (userType !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Redirect authenticated users away from home
  if (pathname === "/" && token) {
    // ✅ Always go to dashboard, never admin
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Default allow
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/admin/:path*"], // protect dashboard + admin
};
