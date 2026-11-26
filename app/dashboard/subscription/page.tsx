"use client";

import React, { Suspense, useEffect, useState } from "react";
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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function SubscriptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [isUpgrading, setIsUpgrading] = useState(false);

  const userPlan =
    (session?.user as { subscriptionPlan?: string } | undefined)
      ?.subscriptionPlan || "free";
  const isPremium = userPlan === "premium";

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const legacySuccess = searchParams.get("success");
    const legacyCancelled = searchParams.get("cancelled");

    if (paymentStatus === "success" || legacySuccess === "true") {
      toast.success("Payment successful! Welcome to Premium.", {
        duration: 4000,
      });
      refetch?.();
      router.replace("/dashboard/subscription");
      router.refresh();
    } else if (paymentStatus === "cancelled" || legacyCancelled === "true") {
      toast.error("Payment cancelled. You are still on the Free plan.");
      router.replace("/dashboard/subscription");
    }
  }, [searchParams, router, refetch]);

  const handleUpgradeClick = async () => {
    if (isPremium || isUpgrading) return;

    try {
      setIsUpgrading(true);

      const res = await fetch(
        `${API_BASE_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Could not start Stripe checkout.");
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      } else {
        toast.error("Stripe checkout URL was not returned.");
      }
    } catch (error) {
      console.error("Upgrade error:", error);
      toast.error("Network error while creating checkout session.");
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

      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
        {/* Free Plan Card */}
        <Card
          className={`relative flex flex-col ${
            !isPremium ? "border-primary shadow-md" : "opacity-90"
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

        {/* Premium Plan Card */}
        <Card
          className={`relative flex flex-col ${
            isPremium ? "border-primary shadow-md" : "border-primary/60"
          }`}
        >
          <Badge className="absolute right-4 top-4 bg-primary text-primary-foreground">
            {isPremium ? "ACTIVE PLAN" : "RECOMMENDED"}
          </Badge>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-primary">
              <Crown className="size-5" />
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