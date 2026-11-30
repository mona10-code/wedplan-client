"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Heart, Star } from "lucide-react"

import { Button } from "@/components/ui/button"

type MarketplaceStats = {
  vendors: number
  services: number
  eventsPlanned: number
}

function formatCount(value: number | undefined, suffix = "+") {
  if (value === undefined) {
    return "—"
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k${suffix}`
  }

  return `${value}${suffix}`
}

export function HeroSection() {
  const [stats, setStats] = useState<MarketplaceStats | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const response = await fetch("/api/public/stats")

        if (!response.ok) {
          return
        }

        const data = (await response.json()) as MarketplaceStats

        if (!cancelled) {
          setStats(data)
        }
      } catch {
        // The hero still renders with placeholder dashes; the marketplace page
        // shows the real error state.
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="relative overflow-hidden bg-background pt-24 pb-32 lg:pt-36 lg:pb-40">
      {/* Background decoration */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-linear-to-tr from-primary/30 to-secondary/30 opacity-30 sm:left-[calc(50%-30rem)] sm:w-288.75" />
      </div>

      <div className="mx-auto max-w-7xl px-6 text-center lg:px-8">
        {/* Top Badge */}
        <div className="mb-8 flex justify-center">
          <div className="relative flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20 ring-inset">
            <Star className="size-4" aria-hidden="true" />
            <span>
              {stats ? `${stats.vendors} vendors on WedPlan` : "Wedding vendors, all in one place"}
            </span>
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="mx-auto max-w-4xl font-display text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
          Make Your Dream <br className="hidden sm:block" />
          <span className="relative inline-block text-primary">
            Wedding
            <Heart className="absolute -top-2 -right-8 size-6 animate-pulse fill-primary/50 text-primary/50" />
          </span>{" "}
          Unforgettable
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          Discover the perfect venues, photographers, and planners. Book trusted vendors and manage every detail of your special day in one beautiful place.
        </p>

        {/* Call to Action Buttons */}
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link href="/services">
            <Button size="lg" className="h-12 gap-2 rounded-full px-8 text-base">
              Browse Services <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button size="lg" variant="outline" className="h-12 rounded-full px-8 text-base">
              List Your Business
            </Button>
          </Link>
        </div>

        {/* Live marketplace stats */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-8 border-t border-border/50 pt-8 sm:grid-cols-3">
          <div>
            <p className="text-3xl font-semibold text-foreground">
              {formatCount(stats?.vendors)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Vendors</p>
          </div>
          <div>
            <p className="text-3xl font-semibold text-foreground">
              {formatCount(stats?.services)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Services listed</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-3xl font-semibold text-foreground">
              {formatCount(stats?.eventsPlanned)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Events booked</p>
          </div>
        </div>
      </div>
    </section>
  )
}
