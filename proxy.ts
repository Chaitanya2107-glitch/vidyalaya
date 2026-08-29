import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session";

/*
 * Proxy (Next.js 16 middleware) - runs on every matched request.
 *
 * Responsibilities:
 *   1. Redirect unauthenticated users away from protected routes to /login.
 *   2. Redirect authenticated users away from /login and /register to their
 *      role-specific dashboard.
 *   3. Enforce role separation:
 *        /teacher/* - teacher role only; students are redirected to /student/dashboard
 *        /student/* - student role only; teachers are redirected to /teacher/dashboard
 *
 * Session is a signed JWT in an httpOnly cookie (set by loginAction).
 */
export async function proxy(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  const { pathname } = request.nextUrl;

  const isTeacherRoute = pathname.startsWith("/teacher");
  const isStudentRoute = pathname.startsWith("/student");
  const isProtected = isTeacherRoute || isStudentRoute;
  const isAuthRoute =
    pathname.startsWith("/login") || pathname.startsWith("/register");

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && session) {
    const url = request.nextUrl.clone();
    url.pathname =
      session.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
    return NextResponse.redirect(url);
  }

  if (isProtected && session) {
    if (isTeacherRoute && session.role !== "teacher") {
      const url = request.nextUrl.clone();
      url.pathname = "/student/dashboard";
      return NextResponse.redirect(url);
    }

    if (isStudentRoute && session.role !== "student") {
      const url = request.nextUrl.clone();
      url.pathname = "/teacher/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
