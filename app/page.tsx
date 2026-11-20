import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-128 bg-[radial-gradient(ellipse_at_top,var(--primary),transparent_65%)] opacity-15 blur-2xl"
      />

      <section className="mx-auto w-full max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Wedding planning, simplified
          </p>

          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Plan the wedding you have always imagined
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Discover trusted venues, photographers, florists and more — then request bookings from
            the vendors who fit your day.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/services"
              className={buttonVariants({ size: "lg", className: "h-11 px-6 text-[0.95rem]" })}
            >
              Explore wedding services
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 px-6 text-[0.95rem]",
              })}
            >
              Join as a vendor
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
