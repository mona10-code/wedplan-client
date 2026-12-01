import { NextResponse, type NextRequest } from "next/server"

/**
 * Route gate for private pages.
 *
 * Next.js 16 renamed `middleware.ts` to `proxy.ts` - the behaviour is identical.
 * This only checks that a Better Auth session cookie exists (an optimistic
 * check that avoids a round-trip on every navigation). Real authorisation -
 * ownership and role checks - still happens on the Express API, which is the
 * only place that can be trusted.
 */
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const

/**
 * The cookie check below only works when the API is reached through this
 * origin (the `/api/*` rewrite). In direct mode the session cookie belongs to
 * the API origin and is never attached to requests for these pages - checking
 * for it here would redirect every signed-in user back to `/sign-in` forever.
 * In that mode we let the client-side guard (`useRequireAuth`) decide.
 */
const CROSS_ORIGIN_API =
  process.env.NEXT_PUBLIC_API_DIRECT === "true" &&
  /^[a-z][a-z0-9+.-]*:\/\//i.test((process.env.NEXT_PUBLIC_API_URL ?? "").trim())

export function proxy(request: NextRequest) {
  if (CROSS_ORIGIN_API) {
    return NextResponse.next()
  }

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
