import type { Metadata } from "next"
import Link from "next/link"

import { PlaceholderPage } from "@/components/layout/placeholder-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Browse Services",
}

const CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
]

export default function BrowseServicesPage() {
  return (
    <PlaceholderPage
      eyebrow="Browse services"
      title="Every wedding service, in one place"
      description="The catalogue is being wired to the Express API. Approved and active services will show up here with search, category and location filters, plus price sorting."
    >
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <span
            key={category}
            className="rounded-full border border-border/70 bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground"
          >
            {category}
          </span>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-dashed bg-card/60 p-6 text-center">
        <p className="text-sm font-medium text-foreground">No services published yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Once vendors add services and an admin approves them, they will appear in this list.
        </p>
        <Link href="/" className={buttonVariants({ variant: "outline", className: "mt-6" })}>
          Back to home
        </Link>
      </div>
    </PlaceholderPage>
  )
}
