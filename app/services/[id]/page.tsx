"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, ShieldCheck, Clock, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/api-client";

type ServiceDetail = {
  _id: string;
  serviceName: string;
  category: string;
  location?: string;
  price: number;
  description?: string;
  images?: string[];
  vendor?: {
    name?: string;
    email?: string;
    businessName?: string | null;
    image?: string | null;
  } | null;
};

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeImage, setActiveImage] = useState("");

  const [bookingData, setBookingData] = useState({ date: "", location: "", message: "" });

  // সার্ভিস ডিটেইলস ফেচ
  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await fetch(`/api/services/${params.id}`);
        if (res.ok) {
          const data = (await res.json()) as ServiceDetail;
          setService(data);
          if (data.images && data.images.length > 0) setActiveImage(data.images[0]);
        } else {
          toast.error("Service not found");
          router.push("/services");
        }
      } catch {
        toast.error("Failed to load service");
      } finally {
        setIsLoading(false);
      }
    };
    if (params.id) fetchService();
  }, [params.id, router]);

  // বুকিং ক্লিক
  const handleBookClick = (e: React.MouseEvent) => {
    if (!session?.user) {
      e.preventDefault();
      toast.error("Please sign in to book this service.");
      router.push(`/sign-in?next=${encodeURIComponent(`/services/${params.id}`)}`);
      return;
    }

    const role = session.user.role;
    if (role === "vendor") {
      e.preventDefault();
      toast.error("Vendors cannot book services.");
      return;
    }
    if (role === "admin") {
      e.preventDefault();
      toast.error("Admins cannot book services.");
      return;
    }
    // কাস্টমার হলে ফর্ম খুলবে
  };

  // বুকিং সাবমিট (API তে পাঠানো)
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    if (!bookingData.date || !bookingData.location) {
      toast.error("Please fill in the event date and location.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId: service._id,
          eventDate: bookingData.date,
          eventLocation: bookingData.location,
          message: bookingData.message,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setIsBookingOpen(false);
        toast.success("Booking request sent successfully!");
        router.push("/dashboard/bookings");
      } else {
        toast.error(data.error || "Failed to send request.");
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!service) return null;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="text-sm text-muted-foreground">
        <span className="hover:text-primary cursor-pointer" onClick={() => router.push("/services")}>Services</span> 
        <span className="mx-2">/</span> 
        <span className="text-foreground">{service.category}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side (Images & Desc) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="aspect-video w-full overflow-hidden rounded-xl border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeImage || "https://images.unsplash.com/photo-1519741497674-611481863552"} alt={service.serviceName} className="w-full h-full object-cover" />
            </div>
            {(service.images?.length ?? 0) > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {service.images?.map((img: string, idx: number) => (
                  <div key={idx} onClick={() => setActiveImage(img)} className={`aspect-video rounded-lg overflow-hidden border-2 cursor-pointer ${activeImage === img ? 'border-primary' : 'border-transparent opacity-70'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <Badge variant="secondary" className="bg-primary/10 text-primary">{service.category}</Badge>
                <span className="text-sm text-muted-foreground">
                  {service.vendor?.businessName || service.vendor?.name || "WedPlan vendor"}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight">{service.serviceName}</h1>
              <div className="flex items-center text-muted-foreground mt-3">
                <MapPin className="size-4 mr-1 shrink-0" /> {service.location}
              </div>
            </div>
            <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none text-muted-foreground">
              <h3 className="text-lg font-semibold text-foreground mb-2">About this service</h3>
              <p className="leading-relaxed whitespace-pre-wrap">{service.description || "No description provided."}</p>
            </div>
          </div>
        </div>

        {/* Right Side (Booking Card) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <Card className="shadow-md border-primary/20">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Starting from</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">${service.price}</span>
                    <span className="text-muted-foreground">/ event</span>
                  </div>
                </div>
                <div className="space-y-3 py-4 border-y border-border/50">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground"><ShieldCheck className="size-5 text-green-500" /> Approved by WedPlan</div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground"><Clock className="size-5 text-blue-500" /> Vendor replies to requests</div>
                </div>

                <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
  <DialogTrigger 
  className={cn(buttonVariants({ size: "lg", className: "w-full h-12 text-base font-semibold" }))} 
  onClick={handleBookClick}
>
  Request Booking
</DialogTrigger>
                  <DialogContent className="sm:max-w-106.25">
                    <DialogHeader>
                      <DialogTitle>Book this service</DialogTitle>
                      <DialogDescription>Send a request to the vendor. They will review and get back to you.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBookingSubmit} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="date">Event Date</Label>
                        <Input id="date" type="date" required value={bookingData.date} onChange={(e) => setBookingData({...bookingData, date: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Event Location</Label>
                        <Input id="location" placeholder="e.g., Dhaka, Bangladesh" required value={bookingData.location} onChange={(e) => setBookingData({...bookingData, location: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message (Optional)</Label>
                        <Textarea id="message" placeholder="Any specific requirements?" value={bookingData.message} onChange={(e) => setBookingData({...bookingData, message: e.target.value})} />
                      </div>
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" /> Sending...</> : "Send Request"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Vendor Information</h3>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                    {service.vendor?.name?.charAt(0) || "V"}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{service.vendor?.businessName || service.vendor?.name || "WedPlan Vendor"}</p>
                    <p className="text-xs text-muted-foreground">{service.vendor?.email || "Approved partner"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}