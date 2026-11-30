"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Legacy Stripe return URL. The real confirmation happens on the subscription
 * page, which verifies the session with the API before showing "Premium".
 * Forwarding keeps the query string so that verification can run.
 */
export default function CheckoutSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const next = new URLSearchParams({ payment: "success" });

    if (sessionId) {
      next.set("session_id", sessionId);
    }

    router.replace(`/dashboard/subscription?${next.toString()}`);
  }, [router]);

  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">
        Checking your payment...
      </p>
    </div>
  );
}
