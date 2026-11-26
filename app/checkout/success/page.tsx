"use client";

import Link from "next/link";
import { CheckCircle2, Crown, ArrowRight, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function CheckoutSuccessPage() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-20 flex flex-col items-center justify-center text-center">
      
      {/* Success Animation / Icon */}
      <div className="relative mb-8">
        <div className="absolute inset-0 animate-ping rounded-full bg-green-500/20" />
        <div className="relative flex size-24 items-center justify-center rounded-full bg-green-500/10 border border-green-500/20">
          <CheckCircle2 className="size-12 text-green-500" />
        </div>
      </div>

      <h1 className="text-4xl font-display font-semibold tracking-tight mb-4">
        Payment Successful!
      </h1>
      <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
        Thank you for upgrading! Your account has been successfully upgraded to the Premium Plan. You can now publish unlimited services.
      </p>

      <Card className="w-full max-w-md bg-primary/5 border-primary/20 mb-8">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex items-center justify-center gap-2">
            <Crown className="size-6 text-primary" /> Premium Activated
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>✓ Unlimited service publishing unlocked</p>
          <p>✓ Priority listing in search results</p>
          <p>✓ Premium badge on your profile</p>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Link href="/dashboard">
          <Button size="lg" className="w-full sm:w-auto h-12 px-8">
            <LayoutDashboard className="mr-2 size-5" /> Go to Dashboard
          </Button>
        </Link>
        <Link href="/dashboard/services">
          <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8">
            Add a Service <ArrowRight className="ml-2 size-5" />
          </Button>
        </Link>
      </div>

    </div>
  );
}