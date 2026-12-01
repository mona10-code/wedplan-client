import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

const DIRECT_API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

/**
 * Browser API calls normally go through this app's own `/api/*` rewrite
 * (`next.config.mjs` -> `API_ORIGIN`), so the Better Auth session cookie is
 * first-party and every request looks same-origin to the browser.
 *
 * Calling the Express API directly from a different site (for example
 * `wedplan-client-steel.vercel.app` -> `wedplan-server-lac.vercel.app`) makes
 * the session cookie third-party. Many browsers drop it: the password check
 * succeeds, the cookie never comes back, and every guarded page bounces to
 * /sign-in - the "signed in but stuck" bug.
 *
 * `NEXT_PUBLIC_API_DIRECT=true` opts back into browser calls to
 * `NEXT_PUBLIC_API_URL`. Only use it when both hosts share a registered domain
 * (`app.example.com` + `api.example.com`), never for two `*.vercel.app` sites.
 */
export const USE_DIRECT_API =
  process.env.NEXT_PUBLIC_API_DIRECT === "true" && DIRECT_API_URL.length > 0;

/** Empty means "relative to this origin" - i.e. through the Next.js rewrite. */
export const API_BASE_URL = USE_DIRECT_API ? DIRECT_API_URL : "";

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  // Keep the session cookie attached for both modes. Same-origin is the
  // default; the direct mode needs `include` because the API is cross-origin.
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
