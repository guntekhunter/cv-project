// middleware.ts
import { NextResponse, NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const userType = request.cookies.get("userType")?.value; // e.g. "admin" or "user"
  const pathname = request.nextUrl.pathname;

  // Helper to check token expiration
  const isTokenExpired = (token: string) => {
    try {
      const [, payload] = token.split(".");
      if (!payload) return true;
      const decoded = JSON.parse(atob(payload.replace(/_/g, "/").replace(/-/g, "+")));
      if (!decoded.exp) return true;
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (e) {
      return true; // Invalid token
    }
  };

  const expired = token ? isTokenExpired(token) : true;

  // Protected dashboard (only need token)
  if (pathname.startsWith("/dashboard")) {
    if (!token || expired) {
      // If expired, clear cookies might be good, but redirect is strictly required
      const response = NextResponse.redirect(new URL("/", request.url));
      if (expired && token) {
        response.cookies.delete("token");
        response.cookies.delete("userType");
      }
      return response;
    }
  }

  // Protected admin (must be admin)
  if (pathname.startsWith("/admin")) {
    if (!token || expired) {
      const response = NextResponse.redirect(new URL("/", request.url));
      if (expired && token) {
        response.cookies.delete("token");
        response.cookies.delete("userType");
      }
      return response;
    }
    if (userType !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Redirect authenticated users away from home
  if (pathname === "/") {
    if (token && !expired) {
      // ✅ Always go to dashboard if valid
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } else if (token && expired) {
      // Cleanup expired token if they hit home
      const response = NextResponse.next();
      response.cookies.delete("token");
      response.cookies.delete("userType");
      return response;
    }
  }

  // Default allow
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/admin/:path*"], // protect dashboard + admin
};
