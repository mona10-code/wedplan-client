import type { Metadata } from "next"
import Link from "next/link"

import { PlaceholderPage } from "@/components/layout/placeholder-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Sign Up",
}

export default function SignUpPage() {
  return (
    <PlaceholderPage
      eyebrow="Join WedPlan"
      title="Create your account"
      description="Registration will collect your name, email, password, optional profile image and account role (vendor or customer), with Google sign-up and ImgBB uploads handled through the Express API."
    >
      <div className="rounded-2xl border border-dashed bg-card/60 p-6 text-center">
        <p className="text-sm font-medium text-foreground">Registration is not wired up yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Use the demo sign-in to explore the app in the meantime. Vendor and customer accounts
          created here will later be stored in the Better Auth <code>users</code> collection.
        </p>
        <Link href="/sign-in" className={buttonVariants({ className: "mt-6" })}>
          Go to sign in
        </Link>
      </div>
    </PlaceholderPage>
  )
}
