import Link from "next/link";
import { ArrowRight, Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background pt-24 pb-32 lg:pt-36 lg:pb-40">
      {/* Background decoration */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary/30 to-secondary/30 opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
        {/* Top Badge */}
        <div className="mb-8 flex justify-center">
          <div className="relative flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-primary bg-primary/10 ring-1 ring-inset ring-primary/20">
            <Star className="size-4" />
            <span>Trusted by 10,000+ Happy Couples</span>
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="mx-auto max-w-4xl font-display text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
          Make Your Dream <br className="hidden sm:block" />
          <span className="text-primary relative inline-block">
            Wedding
            <Heart className="absolute -right-8 -top-2 size-6 text-primary/50 fill-primary/50 animate-pulse" />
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
            <Button size="lg" className="rounded-full gap-2 text-base h-12 px-8">
              Browse Services <ArrowRight className="size-4" />
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button size="lg" variant="outline" className="rounded-full text-base h-12 px-8">
              List Your Business
            </Button>
          </Link>
        </div>

        {/* Trust Indicators / Stats */}
        <div className="mt-16 grid grid-cols-2 gap-8 sm:grid-cols-3 max-w-3xl mx-auto border-t border-border/50 pt-8">
          <div>
            <p className="text-3xl font-semibold text-foreground">500+</p>
            <p className="text-sm text-muted-foreground mt-1">Expert Vendors</p>
          </div>
          <div>
            <p className="text-3xl font-semibold text-foreground">2k+</p>
            <p className="text-sm text-muted-foreground mt-1">Events Planned</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-3xl font-semibold text-foreground">4.9/5</p>
            <p className="text-sm text-muted-foreground mt-1">Average Rating</p>
          </div>
        </div>
      </div>
    </section>
  );
}