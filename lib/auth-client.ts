import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

const DIRECT_API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

/**
 * Optional direct API origin for data requests (`authFetch` only).
 *
 * Auth requests NEVER use it: they always go through this app's own
 * `/api/auth/*` rewrite so the session cookie and the OAuth `state` cookie
 * live on the app's origin, which is also the origin registered as Google's
 * redirect URI. Calling Better Auth on another site breaks OAuth with
 * `state_mismatch` and makes the session cookie third-party.
 */
export const USE_DIRECT_API =
  process.env.NEXT_PUBLIC_API_DIRECT === "true" && DIRECT_API_URL.length > 0;

/** Empty means "relative to this origin" - i.e. through the Next.js rewrite. */
export const API_BASE_URL = USE_DIRECT_API ? DIRECT_API_URL : "";

export const authClient = createAuthClient({
  // Always same-origin: `/api/auth/*` is proxied to the Express API by
  // `next.config.mjs`. An absolute cross-site baseURL here is what produced
  // "We could not complete Google sign-in".
  baseURL: "",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, defaultValue: "customer" },
        businessName: { type: "string", required: false },
        subscriptionPlan: {
          type: "string",
          required: false,
          defaultValue: "free",
          input: false,
        },
        blocked: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
      },
    }),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession, updateUser } = authClient;

export type AuthClient = typeof authClient;
