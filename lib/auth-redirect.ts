/**
 * Shared helpers for the OAuth round-trip.
 *
 * The API and the Next.js app run on different ports/origins in development, so
 * every client-side redirect target must be built from the browser's own origin
 * (or `NEXT_PUBLIC_APP_URL` during SSR). Never use `BETTER_AUTH_URL` here - that
 * variable points at the API, not at this app.
 */

export const DEFAULT_AUTH_REDIRECT = "/dashboard"

export const GOOGLE_AUTH_ERROR_MESSAGE =
  "We could not complete Google sign-in. Please try again or use your email and password."

/**
 * Shown when the password/account check succeeded but the browser did not keep
 * the session cookie. This is what happens when the Next.js app and the API are
 * on different sites and third-party cookies are blocked, and it used to leave
 * the sign-in button spinning forever.
 */
export const SESSION_COOKIE_BLOCKED_MESSAGE =
  "You were signed in, but this browser blocked the session cookie, so the dashboard cannot load. Allow cookies and cross-site tracking (or use the same-origin /api proxy) and try again."

/**
 * Reads `?next=` and only accepts same-origin absolute paths.
 * `//evil.com` and `/\evil.com` are rejected to avoid open redirects.
 */
export function getSafeNextPath(fallback: string = DEFAULT_AUTH_REDIRECT) {
  if (typeof window === "undefined") {
    return fallback
  }

  const next = new URLSearchParams(window.location.search).get("next")

  if (!next) {
    return fallback
  }

  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback
  }

  return next
}

/** Origin that receives the post-OAuth redirect. */
export function getClientOrigin() {
  if (typeof window !== "undefined") {
    return window.location.origin
  }

  return (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "")
}

/** Turns Better Auth's `?error=` callback value into a readable message. */
export function getGoogleAuthErrorMessage(error: string | null | undefined) {
  if (!error) {
    return ""
  }

  if (error === "access_denied") {
    return "Google sign-in was cancelled."
  }

  if (error === "account_not_linked") {
    return "An account with this email already exists. Sign in with your password, then try Google again."
  }

  return GOOGLE_AUTH_ERROR_MESSAGE
}
