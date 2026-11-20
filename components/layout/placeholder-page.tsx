import type { ReactNode } from "react"
import { cn } from "cn"

type PlaceholderPageProps = {
  eyebrow?: string
  title: string
  description?: ReactNode
  children?: ReactNode
  className?: string
}

/**
 * Shared shell for the routes that are still waiting on the Express API.
 * Keeps spacing and typography consistent until the real pages land.
 */
export function PlaceholderPage({
  eyebrow,
  title,
  description,
  children,
  className,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className={cn("mx-auto max-w-2xl", className)}>
        {eyebrow ? (
          <p className="text-xs font-semibold tracking-[0.22em] text-primary uppercase">{eyebrow}</p>
        ) : null}
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <div className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </div>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </div>
  )
}
