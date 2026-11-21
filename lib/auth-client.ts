import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

/**
 * Better Auth talks to `/api/auth/*` on this origin. `next.config.mjs` proxies
 * that path to the Express server, so no absolute API URL is needed here.
 *
 * The additional fields mirror `auth.js` on the server. Typing them keeps
 * `signUp.email()` and `useSession()` aware of `role`, `businessName`, etc.
 */
export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, defaultValue: "customer" },
        businessName: { type: "string", required: false },
        subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
        blocked: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    }),
  ],
})

export const { signIn, signUp, signOut, useSession, updateUser } = authClient
