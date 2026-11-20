import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In - WedPlan",
};

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-2xl border bg-card p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <Heart className="size-6 text-primary" />
          </div>
          <h2 className="text-3xl font-display font-semibold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to your WedPlan account to manage your services and bookings.
          </p>
        </div>
        
        <SignInForm />
      </div>
    </div>
  );
}