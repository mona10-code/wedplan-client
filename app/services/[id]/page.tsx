"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  MapPin, 
  Star, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  ShieldCheck, 
  Clock,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

// ডেমো ডাটা (পরে API থেকে আসল ডাটা আনবো)
const mockService = {
  id: "1",
  name: "Premium Wedding Photography",
  category: "Photography",
  price: 1200,
  location: "Dhaka, Bangladesh",
  rating: 4.9,
  reviews: 124,
  description: "Capture your special moments with our premium wedding photography package. We provide full-day coverage, high-end equipment, and a professional team of photographers and videographers. Includes 500+ edited photos and a cinematic highlight reel.",
  images: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=1000&auto=format&fit=crop"
  ],
  vendor: {
    id: "v-1",
    name: "Rose & Vine Events",
    joined: "2023",
    rating: 4.8,
  }
};

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeImage, setActiveImage] = useState(mockService.images[0]);

  const [bookingData, setBookingData] = useState({
    date: "",
    location: "",
    message: "",
  });

  // বুকিং বাটনে ক্লিক করলে যা হবে
  const handleBookClick = () => {
    if (!session?.user) {
      toast.error("Please sign in to book this service.");
      router.push("/sign-in");
      return;
    }

    const role = (session.user as any).role;
    if (role === "vendor") {
      toast.error("Vendors cannot book services.");
      return;
    }
    if (role === "admin") {
      toast.error("Admins cannot book services.");
      return;
    }

    setIsBookingOpen(true);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingData.date || !bookingData.location) {
      toast.error("Please fill in the event date and location.");
      return;
    }

    setIsLoading(true);
    // মক এপিআই কল
    setTimeout(() => {
      setIsLoading(false);
      setIsBookingOpen(false);
      toast.success("Booking request sent successfully! Please wait for vendor approval.");
      router.push("/dashboard/bookings"); // কাস্টমার ড্যাশবোর্ডে বুকিং দেখতে পাবে
    }, 1500);
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Breadcrumb / Back (Optional but good) */}
      <div className="text-sm text-muted-foreground">
        <span className="hover:text-primary cursor-pointer" onClick={() => router.push("/services")}>Services</span> 
        <span className="mx-2">/</span> 
        <span className="text-foreground">{mockService.category}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Image & Thumbnails */}
          <div className="space-y-4">
            <div className="aspect-video w-full overflow-hidden rounded-xl border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeImage} alt={mockService.name} className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              {mockService.images.map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setActiveImage(img)}
                  className={`aspect-video rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${activeImage === img ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{mockService.category}</Badge>
                <div className="flex items-center text-sm font-medium">
                  <Star className="size-4 fill-yellow-400 text-yellow-400 mr-1" />
                  {mockService.rating} ({mockService.reviews} reviews)
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight">{mockService.name}</h1>
              <div className="flex items-center text-muted-foreground mt-3">
                <MapPin className="size-4 mr-1 shrink-0" />
                {mockService.location}
              </div>
            </div>

            <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none text-muted-foreground">
              <h3 className="text-lg font-semibold text-foreground mb-2">About this service</h3>
              <p className="leading-relaxed">{mockService.description}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Booking Card (Sticky) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <Card className="shadow-md border-primary/20">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Starting from</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">${mockService.price}</span>
                    <span className="text-muted-foreground">/ event</span>
                  </div>
                </div>

                <div className="space-y-3 py-4 border-y border-border/50">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <ShieldCheck className="size-5 text-green-500" /> Verified Vendor
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Clock className="size-5 text-blue-500" /> Quick Response Time
                  </div>
                </div>

                {/* Booking Trigger */}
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
                      <DialogDescription>
                        Send a request to the vendor. They will review your event details and get back to you.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBookingSubmit} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="date">Event Date</Label>
                        <Input 
                          id="date" 
                          type="date" 
                          required
                          value={bookingData.date}
                          onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Event Location</Label>
                        <Input 
                          id="location" 
                          placeholder="e.g., Dhaka, Bangladesh" 
                          required
                          value={bookingData.location}
                          onChange={(e) => setBookingData({...bookingData, location: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message to Vendor (Optional)</Label>
                        <Textarea 
                          id="message" 
                          placeholder="Any specific requirements?"
                          value={bookingData.message}
                          onChange={(e) => setBookingData({...bookingData, message: e.target.value})}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Sending...</> : "Send Request"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-center text-muted-foreground">You won't be charged yet.</p>
              </CardContent>
            </Card>

            {/* Vendor Info Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Vendor Information</h3>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                    {mockService.vendor.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{mockService.vendor.name}</p>
                    <p className="text-xs text-muted-foreground">Joined in {mockService.vendor.joined}</p>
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