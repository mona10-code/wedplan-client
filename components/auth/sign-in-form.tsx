"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearPendingRoleCookie,
  getClientOrigin,
  getGoogleAuthErrorMessage,
  getSafeNextPath,
  GOOGLE_AUTH_ERROR_MESSAGE,
  SESSION_COOKIE_BLOCKED_MESSAGE,
} from "@/lib/auth-redirect";
import { authClient } from "@/lib/auth-client";

export function SignInForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Better Auth appends `?error=...` when the OAuth callback fails.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("error");

    if (!oauthError) {
      return;
    }

    // One-time read of the OAuth callback result; the URL is cleaned right
    // after, so this cannot loop or cascade renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(
      getGoogleAuthErrorMessage(oauthError, params.get("error_description"))
    );
    setIsLoading(false);

    params.delete("error");
    params.delete("error_description");
    const query = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );
  }, []);

  const redirectAfterAuth = () => {
    const destination = getSafeNextPath();
    // `router.replace` alone is enough: calling `router.refresh()` right after
    // can cancel the pending navigation and leave the form on this page.
    router.replace(destination);
  };

  const handleCredentialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
      });

      if (signInError) {
        setError(
          signInError.status === 401
            ? "Incorrect email or password."
            : (signInError.message ?? "We could not sign you in. Please try again.")
        );
        return;
      }

      // The password check can succeed while the browser still refuses the
      // session cookie (cross-site API + blocked third-party cookies). Verify
      // the session before navigating so the user gets a real message instead
      // of being bounced back to this page with a spinning button.
      const { data: freshSession } = await authClient.getSession({
        query: { disableCookieCache: true },
      });

      if (!freshSession?.user) {
        setError(SESSION_COOKIE_BLOCKED_MESSAGE);
        return;
      }

      toast.success("Welcome back to WedPlan");
      redirectAfterAuth();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not sign you in. Please try again."
      );
    } finally {
      // Always release the button - a failed redirect or network error must
      // never leave "Signing in..." spinning forever.
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);

    // Signing in must never inherit the role picked on the sign-up page.
    clearPendingRoleCookie();

    const destination = getSafeNextPath();
    const clientOrigin = getClientOrigin();

    try {
      const { error: socialError } = await authClient.signIn.social({
        provider: "google",
        // Where Better Auth sends the browser after Google redirects back.
        callbackURL: `${clientOrigin}${destination}`,
        // Where it sends the browser (with `?error=...`) when consent fails.
        errorCallbackURL: `${clientOrigin}/sign-in`,
      });

      if (socialError) {
        setError(socialError.message || GOOGLE_AUTH_ERROR_MESSAGE);
        setIsLoading(false);
      }
      // On success Better Auth redirects the browser to Google; keep the
      // button in its loading state until the page unloads.
    } catch {
      setError(GOOGLE_AUTH_ERROR_MESSAGE);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20 text-center"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleCredentialLogin} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              className="pl-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>

        <Button type="submit" className="w-full h-11" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" /> Signing in...
            </>
          ) : (
            "Sign In with Email"
          )}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full h-11"
        onClick={handleGoogleLogin}
        disabled={isLoading}
      >
        <svg className="mr-2 size-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
          <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
        </svg>
        Google
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="text-primary hover:underline font-medium">
          Sign up
        </Link>
      </p>
    </div>
  )
}
