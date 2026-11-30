import { authClient } from "@/lib/auth-client";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const JWT_STORAGE_KEY = "wedplan_jwt_token";

/**
 * Better Auth mints these JWTs with a 15 minute lifetime, so a cached token is
 * only reused while it is still valid. Refresh a bit early to avoid a race
 * where the token expires between the check and the API call.
 */
function isFreshJwt(token: string): boolean {
  try {
    if (typeof atob !== "function") return false;

    const payload = token.split(".")[1];
    if (!payload) return false;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const exp = JSON.parse(new TextDecoder().decode(bytes))?.exp;
    if (typeof exp !== "number") return true;

    return exp * 1000 > Date.now() + 30_000;
  } catch {
    return false;
  }
}

export function getStoredJwt(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(JWT_STORAGE_KEY);
}

export function setStoredJwt(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(JWT_STORAGE_KEY, token);
}

export function clearStoredJwt() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(JWT_STORAGE_KEY);
}

/** One request per refresh, shared by every caller (including a 401 retry). */
let pendingTokenFetch: Promise<string | null> | null = null;

export async function fetchBetterAuthJwt(
  forceRefresh = false
): Promise<string | null> {
  if (!forceRefresh) {
    const existing = getStoredJwt();
    if (existing && isFreshJwt(existing)) return existing;
  }

  if (pendingTokenFetch) return pendingTokenFetch;

  pendingTokenFetch = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        clearStoredJwt();
        return null;
      }

      setStoredJwt(data.token);
      return data.token;
    } catch {
      return null;
    } finally {
      pendingTokenFetch = null;
    }
  })();

  return pendingTokenFetch;
}

/**
 * Single entry point for every authenticated API call. When no base URL is
 * configured, relative endpoints go through Next.js's `/api/*` rewrite; when
 * it is configured (dev), they go straight to the Express API. Both paths use
 * the same Bearer token and session cookie.
 */
export async function authFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await fetchBetterAuthJwt(false);

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const buildHeaders = (bearerToken: string | null) => {
    const headers = new Headers(options.headers || {});
    if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    if (bearerToken) {
      headers.set("Authorization", `Bearer ${bearerToken}`);
    }
    return headers;
  };

  const requestOptions: RequestInit = { ...options, credentials: "include" };

  let response = await fetch(url, {
    ...requestOptions,
    headers: buildHeaders(token),
  });

  if (response.status === 401) {
    const refreshedToken = await fetchBetterAuthJwt(true);
    if (refreshedToken && refreshedToken !== token) {
      response = await fetch(url, {
        ...requestOptions,
        headers: buildHeaders(refreshedToken),
      });
    }
  }

  return response;
}
