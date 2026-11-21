import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign Up - WedPlan",
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-2xl border bg-card p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <Heart className="size-6 text-primary" />
          </div>
          <h2 className="text-3xl font-display font-semibold tracking-tight">Create an account</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Join WedPlan to plan your dream wedding or list your business.
          </p>
        </div>
        
        <SignUpForm />
      </div>
    </div>
  );
}