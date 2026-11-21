"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export function SignUpForm() {
  const router = useRouter();
  const { signInAs } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer" as "customer" | "vendor",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // ১. ফাঁকা ফিল্ড চেক
    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill in all required fields.");
      return;
    }

    // ২. পাসওয়ার্ড রুল চেক (মিনিমাম ৬ অক্ষর, ১টি বড়, ১টি ছোট হাতের)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError("Password must be at least 6 characters, include one uppercase and one lowercase letter.");
      return;
    }

    setIsLoading(true);

    // মক রেজিস্ট্রেশন সিমুলেশন
    setTimeout(() => {
      setIsLoading(false);
      signInAs(formData.role); // সেশন সেট করা হলো
      router.push("/dashboard"); // ড্যাশবোর্ডে রিডাইরেক্ট
    }, 1500);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      signInAs("customer");
      router.push("/dashboard");
    }, 1500);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20 text-center">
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
              placeholder="••••••••"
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

        {/* Profile Image (Mock UI for now) */}
        <div className="space-y-2">
          <Label htmlFor="image">Profile Image (Optional)</Label>
          <div className="flex items-center gap-2 border rounded-md p-2 bg-muted/30">
            <ImageIcon className="size-5 text-muted-foreground ml-2" />
            <Input
              id="image"
              type="file"
              className="border-0 bg-transparent file:text-sm file:font-medium cursor-pointer"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Account Role */}
        <div className="space-y-2 pt-2">
          <Label>Account Role</Label>
          <div className="grid grid-cols-2 gap-4">
            <div
              onClick={() => !isLoading && setFormData({ ...formData, role: "customer" })}
              className={cn(
                "cursor-pointer rounded-lg border p-4 text-center transition-all",
                formData.role === "customer" 
                  ? "border-primary bg-primary/5 ring-1 ring-primary" 
                  : "hover:border-primary/50"
              )}
            >
              <p className="font-medium text-sm">Customer</p>
              <p className="text-xs text-muted-foreground mt-1">I want to book services</p>
            </div>
            <div
              onClick={() => !isLoading && setFormData({ ...formData, role: "vendor" })}
              className={cn(
                "cursor-pointer rounded-lg border p-4 text-center transition-all",
                formData.role === "vendor" 
                  ? "border-primary bg-primary/5 ring-1 ring-primary" 
                  : "hover:border-primary/50"
              )}
            >
              <p className="font-medium text-sm">Vendor</p>
              <p className="text-xs text-muted-foreground mt-1">I want to list services</p>
            </div>
          </div>
        </div>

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
  );
}