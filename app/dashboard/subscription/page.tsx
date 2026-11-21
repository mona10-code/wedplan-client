"use client"

import { Check, CreditCard, Sparkles } from "lucide-react"
import { cn } from "cn"

import { DashboardPageHeader } from "@/components/dashboard/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRequireAuth } from "@/lib/use-require-auth"

const PLANS = [
  {
    id: "free" as const,
    name: "Free",
    price: "$0",
    cadence: "forever",
    features: ["Up to 3 active services", "Booking requests", "Standard listing placement"],
  },
  {
    id: "premium" as const,
    name: "Premium",
    price: "$29",
    cadence: "per month",
    features: [
      "Unlimited active services",
      "Priority listing placement",
      "Booking insights and analytics",
    ],
  },
]

export default function SubscriptionPage() {
  const { user } = useRequireAuth()

  if (!user) {
    return null
  }

  const currentPlan = user.subscriptionPlan

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Billing"
        title="Subscription"
        description="Your plan controls how many services you can publish. Upgrading applies to this vendor account only."
        actions={<Badge variant="secondary" className="capitalize">{currentPlan} plan</Badge>}
      />

      <div className="grid gap-5 md:grid-cols-2">
        {PLANS.map((plan) => {
          const active = currentPlan === plan.id

          return (
            <section
              key={plan.id}
              className={cn(
                "flex flex-col rounded-2xl border bg-card p-5",
                active && "border-primary/40 ring-1 ring-primary/30"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold">{plan.name}</h2>
                {active ? (
                  <Badge className="gap-1">
                    <Check className="size-3" aria-hidden="true" />
                    Current plan
                  </Badge>
                ) : null}
              </div>

              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-semibold">{plan.price}</span>
                <span className="text-sm text-muted-foreground">{plan.cadence}</span>
              </p>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                {active ? (
                  <Button variant="outline" className="w-full" disabled>
                    Active
                  </Button>
                ) : (
                  <Button className="w-full gap-2" disabled>
                    <CreditCard className="size-4" aria-hidden="true" />
                    Upgrade to {plan.name}
                  </Button>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <p className="flex items-start gap-2 rounded-2xl border bg-muted/40 p-4 text-xs text-muted-foreground">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        Secure card checkout is not connected yet. Until then, plan changes are applied by an admin
        and cannot be edited from the profile page.
      </p>
    </div>
  )
}
