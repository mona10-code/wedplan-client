"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  Mail, 
  Shield, 
  Gem, 
  Camera, 
  Loader2, 
  Save 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    image: "",
  });

  // ১. সেশন থেকে ডাটা লোড করা
  useEffect(() => {
    if (session?.user) {
      setFormData({
        name: session.user.name || "",
        image: session.user.image || "",
      });
    }
  }, [session]);

  // ২. লগইন না থাকলে সাইন-ইন পেজে পাঠিয়ে দেওয়া
  useEffect(() => {
    if (!isPending && !session) {
      router.push("/sign-in");
    }
  }, [session, isPending, router]);

  // ৩. লোডিং স্টেট (যখন সেশন চেক হচ্ছে বা রিডাইরেক্ট হচ্ছে)
  if (isPending || !session) {
    return (
      <div className="flex flex-col h-[70vh] items-center justify-center gap-4">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Checking authentication...</p>
      </div>
    );
  }

  const user = session.user as any;
  const role = user.role || "customer";
  const plan = user.subscriptionPlan || "free";

  // ছবি আপলোড হ্যান্ডলার
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => ({ ...prev, image: URL.createObjectURL(file) }));
    setIsUploading(true);

    const imgFormData = new FormData();
    imgFormData.append("image", file);

    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`, {
        method: "POST",
        body: imgFormData,
      });
      const data = await response.json();
      
      if (data.success) {
        setFormData((prev) => ({ ...prev, image: data.data.url }));
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Image upload failed.");
      }
    } catch (error) {
      toast.error("Something went wrong with the image upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setIsLoading(true);
    
    // এখানে পরে API কল হবে (যেমন: await authClient.updateUser({ name: formData.name, image: formData.image }))
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Profile updated successfully!");
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight">Profile Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your public profile information and account settings.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Side: Avatar & Read-only Info */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <div 
                className="relative size-32 rounded-full overflow-hidden border-4 border-background shadow-md bg-muted flex items-center justify-center cursor-pointer group mb-4"
                onClick={() => fileInputRef.current?.click()}
              >
                {formData.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formData.image} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="size-12 text-muted-foreground" />
                )}
                
                <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center transition-all">
                  {isUploading ? <Loader2 className="size-6 text-white animate-spin" /> : <Camera className="size-6 text-white" />}
                </div>
              </div>
              
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
              
              <h3 className="font-semibold text-lg">{session.user.name}</h3>
              <p className="text-sm text-muted-foreground">{session.user.email}</p>
              
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Badge variant="secondary" className="capitalize"><Shield className="mr-1 size-3" /> {role}</Badge>
                {role === "vendor" && (
                  <Badge variant="outline" className="capitalize"><Gem className="mr-1 size-3" /> {plan} Plan</Badge>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/30 border-dashed">
            <CardContent className="pt-6 text-sm text-muted-foreground">
              <p>Account Role and Subscription Plan cannot be changed manually. Contact support if you need assistance.</p>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Editable Form */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your basic profile details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 size-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="pl-10"
                      disabled={isLoading || isUploading}
                    />
                  </div>
                </div>

                {/* Email Field (Read Only) */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                    <Input
                      id="email"
                      value={session.user.email}
                      className="pl-10 bg-muted/50 cursor-not-allowed"
                      readOnly
                      disabled
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Email address cannot be changed.</p>
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isLoading || isUploading}>
                    {isLoading ? (
                      <><Loader2 className="mr-2 size-4 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="mr-2 size-4" /> Save Changes</>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}