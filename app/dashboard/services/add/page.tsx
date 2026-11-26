"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UploadCloud, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";

export default function AddServicePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    serviceName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  // টেক্সট এবং নাম্বার ইনপুট হ্যান্ডলার
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // ছবি আপলোড হ্যান্ডলার (ImgBB)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // লোকাল প্রিভিউ দেখানো (সাথে সাথে ছবি দেখা যাবে)
    setImagePreview(URL.createObjectURL(file));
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
        setImagePreview(data.data.url); // আসল লিংক সেভ হলো
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Image upload failed. Try again.");
        setImagePreview(null);
      }
    } catch (error) {
      toast.error("Something went wrong with the image upload.");
      setImagePreview(null);
    } finally {
      setIsUploading(false);
    }
  };

   // ফর্ম সাবমিট হ্যান্ডলার
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.serviceName || !formData.category || !formData.price || !formData.location) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (isUploading) {
      toast.error("Please wait for the image to finish uploading.");
      return;
    }

    setIsLoading(true);

    try {
      // আসল API কল
      const response = await fetch("/api/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Better Auth এর কুকি পাঠানোর জন্য
        body: JSON.stringify({
          serviceName: formData.serviceName,
          category: formData.category,
          description: formData.description,
          price: Number(formData.price),
          location: formData.location,
          images: imagePreview ? [imagePreview] : [], // ইমেজের লিংক অ্যারে আকারে পাঠাচ্ছি
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Service submitted successfully! It is now pending admin approval.");
        router.push("/dashboard/services");
      } else {
        toast.error(data.error || "Failed to add service.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error. Please check if the server is running.");
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/services">
          <Button variant="outline" size="icon" type="button">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-display font-semibold tracking-tight">Add New Service</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Fill out the details below to list your service. Admin approval is required.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-card border rounded-xl p-6 shadow-sm">
        
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Service Name */}
          <div className="space-y-2">
            <Label htmlFor="serviceName">Service Name <span className="text-destructive">*</span></Label>
            <Input 
              id="serviceName" 
              placeholder="e.g., Premium Wedding Photography" 
              value={formData.serviceName}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category <span className="text-destructive">*</span></Label>
            <Select 
              value={formData.category} 
              onValueChange={(value) => setFormData({ ...formData, category: value || "" })}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Photography">Photography</SelectItem>
                <SelectItem value="Venue">Venue</SelectItem>
                <SelectItem value="Catering">Catering</SelectItem>
                <SelectItem value="Decoration">Decoration & Florist</SelectItem>
                <SelectItem value="Makeup">Makeup & Styling</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price">Starting Price ($) <span className="text-destructive">*</span></Label>
            <Input 
              id="price" 
              type="number" 
              placeholder="e.g., 500" 
              value={formData.price}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location <span className="text-destructive">*</span></Label>
            <Input 
              id="location" 
              placeholder="e.g., Dhaka, Bangladesh" 
              value={formData.location}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea 
            id="description" 
            placeholder="Describe your service in detail..." 
            className="min-h-30"
            value={formData.description}
            onChange={handleChange}
            disabled={isLoading}
          />
        </div>

        {/* Image Upload Section */}
        <div className="space-y-2">
          <Label>Service Image</Label>
          
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImageChange}
            disabled={isLoading || isUploading}
          />

          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer relative overflow-hidden"
          >
            {isUploading ? (
              <div className="flex flex-col items-center justify-center h-32">
                <Loader2 className="size-8 text-primary animate-spin mb-2" />
                <p className="text-sm font-medium">Uploading image...</p>
              </div>
            ) : imagePreview ? (
              <div className="flex flex-col items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="Preview" className="h-32 object-contain mb-2 rounded" />
                <p className="text-sm text-primary font-medium flex items-center gap-1">
                  <X className="size-4" /> Click to change image
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32">
                <UploadCloud className="mx-auto size-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium">Click to upload or drag and drop</p>
                <p className="text-xs text-muted-foreground mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 pt-4 border-t">
          <Link href="/dashboard/services">
            <Button type="button" variant="outline" disabled={isLoading || isUploading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading || isUploading}>
            {isLoading ? (
              <><Loader2 className="mr-2 size-4 animate-spin" /> Submitting...</>
            ) : (
              "Submit for Approval"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}