"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { authFetch } from "@/lib/api-client";
import { uploadImage, validateImageFile } from "@/lib/imgbb";

const CATEGORIES = [
  "Photography",
  "Venue",
  "Catering",
  "Decoration",
  "Makeup",
] as const;

function ServiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(Boolean(editId));
  const [isUploading, setIsUploading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<string>("");

  const [formData, setFormData] = useState({
    serviceName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  useEffect(() => {
    if (!editId) return;

    let cancelled = false;

    const load = async () => {
      try {
        const response = await authFetch(`/api/services/${editId}`);

        if (!response.ok) {
          toast.error("We could not load this service.");
          router.replace("/dashboard/services");
          return;
        }

        const service = await response.json();

        if (cancelled) return;

        setFormData({
          serviceName: service.serviceName ?? "",
          category: service.category ?? "",
          description: service.description ?? "",
          price: service.price != null ? String(service.price) : "",
          location: service.location ?? "",
        });
        setImages(Array.isArray(service.images) ? service.images : []);
        setStatus(service.status ?? "");
      } catch {
        if (!cancelled) {
          toast.error("Network error while loading the service.");
        }
      } finally {
        if (!cancelled) {
          setIsFetching(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [editId, router]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((current) => ({
      ...current,
      [event.target.id]: event.target.value,
    }));
  };

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      toast.error(validationError);
      event.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const url = await uploadImage(file);
      setImages([url]);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !formData.serviceName.trim() ||
      !formData.category ||
      !formData.price ||
      !formData.location.trim()
    ) {
      toast.error("Please fill in the service name, category, price and location.");
      return;
    }

    if (isUploading) {
      toast.error("Please wait for the image to finish uploading.");
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        serviceName: formData.serviceName.trim(),
        category: formData.category,
        description: formData.description.trim(),
        price: Number(formData.price),
        location: formData.location.trim(),
        images,
      };

      const response = await authFetch(
        editId ? `/api/services/${editId}` : "/api/services",
        {
          method: editId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(data.error || "Could not save the service.");
        return;
      }

      toast.success(
        editId
          ? data.message || "Service updated."
          : "Service submitted for approval."
      );
      router.push("/dashboard/services");
      router.refresh();
    } catch {
      toast.error("Network error. Please check if the server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const imagePreview = images[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/services">
          <Button variant="outline" size="icon" type="button" aria-label="Back to services">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {editId ? "Edit Service" : "Add New Service"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {editId
              ? "Update your listing. Rejected services are resubmitted for approval."
              : "Fill out the details below to list your service. Admin approval is required."}
          </p>
        </div>
      </div>

      {status === "rejected" ? (
        <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-700 dark:text-yellow-400">
          This service was rejected. Saving changes resubmits it for review.
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-card p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="serviceName">
              Service Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="serviceName"
              placeholder="e.g., Premium Wedding Photography"
              value={formData.serviceName}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">
              Category <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((current) => ({ ...current, category: value || "" }))
              }
              disabled={isLoading}
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">
              Starting Price ($) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="price"
              type="number"
              min="1"
              step="1"
              placeholder="e.g., 500"
              value={formData.price}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">
              Location <span className="text-destructive">*</span>
            </Label>
            <Input
              id="location"
              placeholder="e.g., Dhaka, Bangladesh"
              value={formData.location}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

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
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed p-8 text-center transition-colors hover:bg-muted/50"
          >
            {isUploading ? (
              <div className="flex h-32 flex-col items-center justify-center">
                <Loader2 className="mb-2 size-8 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm font-medium">Uploading image...</p>
              </div>
            ) : imagePreview ? (
              <div className="flex flex-col items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Service preview"
                  className="mb-2 h-32 rounded object-contain"
                />
                <p className="flex items-center gap-1 text-sm font-medium text-primary">
                  <X className="size-4" aria-hidden="true" /> Click to change image
                </p>
              </div>
            ) : (
              <div className="flex h-32 flex-col items-center justify-center">
                <UploadCloud className="mb-2 size-8 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-medium">Click to upload an image</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, WEBP or GIF (max 5MB)
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t pt-4">
          <Link href="/dashboard/services">
            <Button type="button" variant="outline" disabled={isLoading || isUploading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading || isUploading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : editId ? (
              "Save changes"
            ) : (
              "Submit for Approval"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function AddServicePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        </div>
      }
    >
      <ServiceForm />
    </Suspense>
  );
}
