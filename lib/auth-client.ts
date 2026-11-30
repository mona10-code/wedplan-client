import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

/**
 * When `NEXT_PUBLIC_API_URL` is set, auth talks directly to the Express API
 * (Better Auth appends `/api/auth`). Otherwise it stays same-origin and uses
 * the `/api/auth/*` rewrite in `next.config.mjs`.
 */
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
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