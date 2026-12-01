"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Image as ImageIcon, Loader2, Lock, Mail, User, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getClientOrigin,
  getGoogleAuthErrorMessage,
  getSafeNextPath,
  GOOGLE_AUTH_ERROR_MESSAGE,
  SESSION_COOKIE_BLOCKED_MESSAGE,
} from "@/lib/auth-redirect";
import { authClient } from "@/lib/auth-client";
import { uploadImage, validateImageFile } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

type SignUpRole = "customer" | "vendor";

export function SignUpForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    businessName: "",
    role: "customer" as SignUpRole,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      e.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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
    setError(getGoogleAuthErrorMessage(oauthError));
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");

    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill in all required fields.");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError(
        "Password must be at least 6 characters, include one uppercase and one lowercase letter."
      );
      return;
    }

    if (formData.role === "vendor" && !formData.businessName.trim()) {
      setError("Please add your business name so customers know who they are booking.");
      return;
    }

    setIsLoading(true);

    try {
      const image = imageFile ? await uploadImage(imageFile) : undefined;

      const { error: signUpError } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        image,
        role: formData.role,
        businessName:
          formData.role === "vendor" ? formData.businessName.trim() : undefined,
      });

      if (signUpError) {
        setError(
          signUpError.status === 422
            ? "An account with this email already exists."
            : (signUpError.message ?? "We could not create your account. Please try again.")
        );
        return;
      }

      // Same guard as sign-in: never navigate to a dashboard the browser will
      // not be able to load because the session cookie was dropped.
      const { data: freshSession } = await authClient.getSession({
        query: { disableCookieCache: true },
      });

      if (!freshSession?.user) {
        setError(SESSION_COOKIE_BLOCKED_MESSAGE);
        return;
      }

      toast.success("Account created. Welcome to WedPlan!");
      // No `router.refresh()` here - it can cancel the pending navigation.
      router.replace(getSafeNextPath());
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);

    const destination = getSafeNextPath();
    const clientOrigin = getClientOrigin();

    const chosenRole = formData.role === "vendor" ? "vendor" : "customer";
    if (typeof document !== "undefined") {
      document.cookie = `wedplan_pending_role=${encodeURIComponent(chosenRole)}; path=/; max-age=300; SameSite=Lax`;
    }

    try {
      const { error: socialError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${clientOrigin}${destination}`,
        errorCallbackURL: `${clientOrigin}/sign-up`,
      });

      if (socialError) {
        setError(socialError.message || GOOGLE_AUTH_ERROR_MESSAGE);
        setIsLoading(false);
      }
      // On success Better Auth redirects the browser to Google.
    } catch {
      setError(GOOGLE_AUTH_ERROR_MESSAGE);
      setIsLoading(false);
    }
  };
  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20 text-center"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="name"
              autoComplete="name"
              placeholder="John Doe"
              className="pl-10"
              value={formData.name}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Email */}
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
              value={formData.email}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="********"
              className="pl-10"
              value={formData.password}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
          <p className="text-[0.8rem] text-muted-foreground">
            Min 6 characters, 1 uppercase, 1 lowercase.
          </p>
        </div>

        {/* Profile Image */}
        <div className="space-y-2">
          <Label htmlFor="image">Profile Image (Optional)</Label>
          <div className="flex items-center gap-2 border rounded-md p-2 bg-muted/30">
            <ImageIcon className="size-5 text-muted-foreground ml-2" />
            <Input
              id="image"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="border-0 bg-transparent file:text-sm file:font-medium cursor-pointer"
              disabled={isLoading}
            />
            {imagePreview ? (
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove selected image"
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagePreview}
              alt="Selected profile preview"
              className="size-16 rounded-full object-cover ring-2 ring-primary/20"
            />
          ) : null}
        </div>

        {/* Account Role */}
        <div className="space-y-2 pt-2">
          <Label>Account Role</Label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setFormData({ ...formData, role: "customer" })}
              aria-pressed={formData.role === "customer"}
              className={cn(
                "rounded-lg border p-4 text-center transition-all",
                formData.role === "customer"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "hover:border-primary/50"
              )}
            >
              <p className="font-medium text-sm">Customer</p>
              <p className="text-xs text-muted-foreground mt-1">I want to book services</p>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setFormData({ ...formData, role: "vendor" })}
              aria-pressed={formData.role === "vendor"}
              className={cn(
                "rounded-lg border p-4 text-center transition-all",
                formData.role === "vendor"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "hover:border-primary/50"
              )}
            >
              <p className="font-medium text-sm">Vendor</p>
              <p className="text-xs text-muted-foreground mt-1">I want to list services</p>
            </button>
          </div>
        </div>

        {/* Vendor business name */}
        {formData.role === "vendor" ? (
          <div className="space-y-2">
            <Label htmlFor="businessName">Business Name</Label>
            <Input
              id="businessName"
              placeholder="Rose & Vine Events"
              value={formData.businessName}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        ) : null}

        <Button type="submit" className="w-full h-11 mt-2" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" /> Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      {/* Divider */}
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
        Already have an account?{" "}
        <Link href="/sign-in" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  )
}
