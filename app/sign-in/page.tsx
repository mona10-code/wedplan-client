import type { Metadata } from "next"
import Link from "next/link"

import { DemoSignInCard } from "@/components/auth/demo-sign-in-card"
import { PlaceholderPage } from "@/components/layout/placeholder-page"

export const metadata: Metadata = {
  title: "Sign In",
}

export default function SignInPage() {
  return (
    <PlaceholderPage
      eyebrow="Welcome back"
      title="Sign in to WedPlan"
      description={
        <>
          Email/password and Google sign-in are handled by Better Auth once the Express API is
          connected. For now, pick a demo role to preview the authenticated navbar and dashboard
          routes.
        </>
      }
    >
      <DemoSignInCard />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to WedPlan?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </PlaceholderPage>
  )
}
