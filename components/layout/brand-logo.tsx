import Link from "next/link"
import { Heart } from "lucide-react"
import { cn } from "cn"

type BrandLogoProps = {
  className?: string
  onNavigate?: () => void
}

export function BrandLogo({ className, onNavigate }: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label="WedPlan home"
      className={cn(
        "group flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary/15">
        <Heart className="size-4.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="font-display text-xl leading-none font-semibold tracking-tight text-foreground">
        Wed<span className="text-primary">Plan</span>
      </span>
    </Link>
  )
}
