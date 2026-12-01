import { NextResponse, type NextRequest } from "next/server"

/**
 * Route gate for private pages.
 *
 * Next.js 16 renamed `middleware.ts` to `proxy.ts` - the behaviour is identical.
 * This only checks that a Better Auth session cookie exists (an optimistic
 * check that avoids a round-trip on every navigation). Real authorisation -
 * ownership and role checks - still happens on the Express API, which is the
 * only place that can be trusted.
 *
 * Auth always runs through this origin (`/api/auth/*` rewrite), so the session
 * cookie from email/password AND Google sign-in is always present here.
 */
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const

export function proxy(request: NextRequest) {
  const isAuthenticated = SESSION_COOKIE_NAMES.some((name) => request.cookies.has(name))

  if (isAuthenticated) {
    return NextResponse.next()
  }

  const signInUrl = new URL("/sign-in", request.url)
  signInUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`)

  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*"],
}
