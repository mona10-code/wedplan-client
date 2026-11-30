"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Crown, Loader2, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/api-client";

function SubscriptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending, refetch } = authClient.useSession();

  const [isUpgrading, setIsUpgrading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmedPlan, setConfirmedPlan] = useState<string | null>(null);

  const processedSessionRef = useRef<string | null>(null);

  const sessionPlan =
    (session?.user as { subscriptionPlan?: string } | undefined)
      ?.subscriptionPlan || "free";
  const userPlan = confirmedPlan || sessionPlan;
  const isPremium = userPlan === "premium";

  const paymentStatus = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (paymentStatus === "cancelled") {
      toast.error("Payment cancelled. You are still on the Free plan.");
      router.replace("/dashboard/subscription", { scroll: false });
      return;
    }

    if (paymentStatus !== "success") {
      return;
    }

    const lockKey = sessionId || "__missing_session_id__";
    if (processedSessionRef.current === lockKey) {
      return;
    }
    processedSessionRef.current = lockKey;

    let cancelled = false;
    let settled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    const confirmPayment = async () => {
      setIsConfirming(true);

      let failure: string | null = null;
      let planFromApi: string | null = null;

      try {
        if (!sessionId) {
          throw new Error(
            "Missing checkout session id. Open the subscription page from the Stripe confirmation link."
          );
        }

        const res = await authFetch("/api/payments/confirm-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sessionId }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || "Payment confirmation failed.");
        }

        if (typeof data.subscriptionPlan === "string") {
          planFromApi = data.subscriptionPlan;
          setConfirmedPlan(data.subscriptionPlan);
        }
      } catch (err) {
        failure =
          err instanceof Error && err.name === "AbortError"
            ? "Payment confirmation timed out. Please refresh the page."
            : err instanceof Error
              ? err.message
              : "Could not verify payment status.";
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (cancelled) return;

      // The Stripe webhook may have upgraded the account even if the redirect
      // check failed, so always re-read the plan before reporting an error.
      let freshPlan: string | null = null;
      try {
        const updated = await authClient.getSession({
          query: { disableCookieCache: true },
        });
        const rawPlan = (
          updated?.data?.user as { subscriptionPlan?: string } | undefined
        )?.subscriptionPlan;
        freshPlan = typeof rawPlan === "string" ? rawPlan : null;
        await refetch();
      } catch {
        // Best effort: the confirm response (if any) still drives the UI.
      }

      if (cancelled) return;

      if (freshPlan) {
        setConfirmedPlan(freshPlan);
      }

      const upgraded =
        freshPlan === "premium" || planFromApi === "premium";

      if (upgraded) {
        toast.success("Payment successful! Welcome to Premium.");
      } else {
        toast.error(
          failure ?? "Payment is still processing. Please refresh in a moment."
        );
      }

      settled = true;
      setIsConfirming(false);
      router.replace("/dashboard/subscription", { scroll: false });
    };

    void confirmPayment();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
      // React Strict Mode mounts effects twice in development. Release the
      // lock when the first pass was aborted so the second pass can finish. 
      if (!settled) {
        processedSessionRef.current = null;
      }
    };
  }, [paymentStatus, sessionId, router, refetch]);

  const handleUpgradeClick = async () => {
    if (isPremium || isUpgrading) return;

    try {
      setIsUpgrading(true);
      const res = await authFetch(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Could not start Stripe checkout.");
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("Checkout URL missing from server response.");
      }
    } catch (error) {
      console.error("Upgrade click error:", error);
      toast.error("Network error while starting checkout.");
    } finally {
      setIsUpgrading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Upgrade Your Business
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Choose the plan that fits your needs. Get unlimited service publishing,
          priority listing, and more with our Premium plan.
        </p>
      </div>

      {isConfirming && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex max-w-2xl items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Confirming your payment with Stripe...
        </div>
      )}

      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <Card
          className={`relative flex flex-col ${
            !isPremium ? "border-primary shadow-md" : "opacity-80"
          }`}
        >
          {!isPremium && (
            <Badge className="absolute right-4 top-4 bg-primary text-primary-foreground">
              CURRENT PLAN
            </Badge>
          )}
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Star className="size-5 text-muted-foreground" />
              Free Plan
            </CardTitle>
            <CardDescription>
              Perfect for getting started as a vendor
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <div className="text-4xl font-bold">
              $0
              <span className="text-lg font-normal text-muted-foreground">
                /month
              </span>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-green-500" />
                <span>Publish up to 3 active services</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-green-500" />
                <span>Basic vendor profile</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-green-500" />
                <span>Receive booking requests</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-green-500" />
                <span>Standard support</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>
              {!isPremium ? "Active Plan" : "Included"}
            </Button>
          </CardFooter>
        </Card>

        {/* Premium Plan */}
        <Card
          className={`relative flex flex-col ${
            isPremium ? "border-primary shadow-md" : "border-primary/40"
          }`}
        >
          <Badge className="absolute right-4 top-4 bg-primary text-primary-foreground">
            {isPremium ? "ACTIVE PLAN" : "RECOMMENDED"}
          </Badge>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Crown className="size-5 text-primary" />
              Premium Plan
            </CardTitle>
            <CardDescription>
              For growing wedding professionals
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <div className="text-4xl font-bold">
              $29
              <span className="text-lg font-normal text-muted-foreground">
                /one-time
              </span>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span>
                  <strong>Unlimited</strong> active service publishing
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span>Priority listing in search results</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span>Premium badge on profile</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span>24/7 Priority support</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full text-base font-semibold"
              onClick={handleUpgradeClick}
              disabled={isPremium || isUpgrading}
            >
              {isUpgrading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : isPremium ? (
                <>
                  <CheckCircle2 className="mr-2 size-4" />
                  Premium Active
                </>
              ) : (
                "Upgrade to Premium"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-green-500" />
        <span>Secure payments powered by Stripe.</span>
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <SubscriptionContent />
    </Suspense>
  );
}