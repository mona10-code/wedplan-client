import type { Metadata } from "next"
import Link from "next/link"

import { PlaceholderPage } from "@/components/layout/placeholder-page"
import { buttonVariants } from "@/components/ui/button"

export function generateMetadata(): Metadata {
  return { title: "Page Not Found" }
}

export default function NotFound() {
  return (
    <PlaceholderPage
      eyebrow="404"
      title="We couldn't find that page"
      description="The link may be broken, or the page may have moved. Let's get you back to planning."
      className="text-center"
    >
      <div className="flex flex-col justify-center gap-2 sm:flex-row">
        <Link href="/" className={buttonVariants()}>
          Back to home
        </Link>
        <Link href="/services" className={buttonVariants({ variant: "outline" })}>
          Browse services
        </Link>
      </div>
    </PlaceholderPage>
  )
}
