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
 * Role chosen on /sign-up before the Google round-trip starts. The API reads it
 * on `user.create` so a vendor who signs up with Google is not downgraded to
 * customer.
 */
export const PENDING_ROLE_COOKIE = "wedplan_pending_role"

export function setPendingRoleCookie(role: string) {
  if (typeof document === "undefined") return

  // A top-level OAuth callback is a cross-site navigation. `Lax` is enough for
  // that, but `None; Secure` also survives in-app/redirect flows and iframes.
  const attributes =
    window.location.protocol === "https:"
      ? "Path=/; Max-Age=300; SameSite=None; Secure"
      : "Path=/; Max-Age=300; SameSite=Lax"

  document.cookie = `${PENDING_ROLE_COOKIE}=${encodeURIComponent(role)}; ${attributes}`
}

export function clearPendingRoleCookie() {
  if (typeof document === "undefined") return

  document.cookie = `${PENDING_ROLE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}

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

/**
 * Better Auth's OAuth error codes that a user can actually act on. Anything
 * else is shown with the code/description in parentheses so the next bug report
 * contains the real cause instead of the old one-size-fits-all sentence.
 */
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  state_mismatch:
    "Google sign-in was interrupted because the sign-in cookie expired or was blocked. Please try again.",
  state_not_found:
    "Google sign-in was interrupted before it finished. Please try again.",
  please_restart_the_process:
    "The Google sign-in session expired. Please try again.",
  no_code: "Google did not return an authorization code. Please try again.",
  invalid_code: "Google rejected this sign-in attempt. Please try again.",
  account_not_linked:
    "An account with this email already exists. Sign in with your password, then try Google again.",
  email_not_found:
    "Google did not share an email address, so an account could not be created.",
  unable_to_get_user_info:
    "Google did not share your profile details. Please try again.",
  signup_disabled: "New account registration is currently disabled.",
  user_not_found: "No account matches this Google login.",
  banned: "This account has been blocked.",
}

/** Turns Better Auth's `?error=` callback value into a readable message. */
export function getGoogleAuthErrorMessage(
  error: string | null | undefined,
  description?: string | null
) {
  if (!error) {
    return description ? description.slice(0, 200) : ""
  }

  const known = OAUTH_ERROR_MESSAGES[error]
  if (known) {
    return known
  }

  const detail = (description || error).trim().slice(0, 200)
  return `${GOOGLE_AUTH_ERROR_MESSAGE} (${detail})`
}
