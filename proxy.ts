import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth/session";

/*
 * Proxy (Next.js 16 middleware) - runs on every matched request.
 *
 * Custom JWT auth — NOT Supabase Auth.
 * Session is a signed JWT in an httpOnly cookie (set by login/register actions).
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
<<<<<<< HEAD
  let session = token ? await verifySessionToken(token) : null;
=======
  const session = token ? await verifySessionToken(token) : null;
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
  const hasInvalidCookie = Boolean(token && !session);

  const { pathname } = request.nextUrl;

  const isTeacherRoute = pathname.startsWith("/teacher");
  const isStudentRoute = pathname.startsWith("/student");
  const isProtected = isTeacherRoute || isStudentRoute;
  const isAuthRoute =
    pathname.startsWith("/login") || pathname.startsWith("/register");

  function withClearedSession(response: NextResponse) {
    if (hasInvalidCookie) {
      response.cookies.delete(SESSION_COOKIE);
    }
    return response;
  }

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return withClearedSession(NextResponse.redirect(url));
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

  return withClearedSession(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
