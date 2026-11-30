"use client";

import { useEffect, useRef } from "react";

import { authClient } from "@/lib/auth-client";
import { clearStoredJwt, fetchBetterAuthJwt } from "@/lib/api-client";

/**
 * Keeps the API Bearer token aligned with the Better Auth session. One instance
 * is mounted in the root layout; the token is fetched on sign-in/OAuth and
 * discarded on sign-out or when a different account signs in.
 */
export function useJwtSync() {
  const { data: session, isPending } = authClient.useSession();
  const lastUserId = useRef<string | null>(null);

  useEffect(() => {
    if (isPending) return;

    const userId = session?.user?.id ?? null;

    if (!userId) {
      lastUserId.current = null;
      clearStoredJwt();
      return;
    }

    if (lastUserId.current !== userId) {
      lastUserId.current = userId;
      // A token belonging to a previous account must never be reused.
      clearStoredJwt();
    }

    void fetchBetterAuthJwt(false);
  }, [session, isPending]);
}
