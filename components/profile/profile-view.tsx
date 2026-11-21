"use client"

import { useRef, useState } from "react"
import { Image as ImageIcon, Loader2, Lock, Mail, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { uploadImage, validateImageFile } from "@/lib/imgbb"
import { ROLE_LABELS, type SessionUser } from "@/lib/session"
import { useRequireAuth } from "@/lib/use-require-auth"

export function ProfileView() {
  const { user, isLoading } = useRequireAuth()

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="space-y-4" aria-hidden="true">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="mt-8 h-64 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <ProfileForm key={user.id} user={user} />
}

function ProfileForm({ user }: { user: SessionUser }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name)
  const [image, setImage] = useState(user.image ?? "")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const hasChanges = name.trim() !== user.name || image !== (user.image ?? "")

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const validationError = validateImageFile(file)
    if (validationError) {
      toast.error(validationError)
      event.target.value = ""
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!name.trim()) {
      toast.error("Your name cannot be empty.")
      return
    }

    setIsSaving(true)

    try {
      let nextImage = image

      if (imageFile) {
        nextImage = await uploadImage(imageFile)
        setImage(nextImage)
      }

      const { error } = await authClient.updateUser({
        name: name.trim(),
        ...(nextImage ? { image: nextImage } : {}),
      })

      if (error) {
        toast.error(error.message ?? "We could not save your profile.")
        return
      }

      setImageFile(null)
      setImagePreview(null)
      toast.success("Profile updated")
    } catch (uploadError) {
      toast.error(uploadError instanceof Error ? uploadError.message : "Something went wrong.")
    } finally {
      setIsSaving(false)
    }
  }

  const previewUser: SessionUser = {
    ...user,
    name: name.trim() || user.name,
    image: imagePreview ?? (image || undefined),
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.22em] text-primary uppercase">
          Profile settings
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Your profile
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Keep your name and photo up to date. Your role and subscription are managed by WedPlan
          and cannot be changed here.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-6">
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <UserAvatar user={previewUser} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-foreground">{previewUser.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
              {user.role === "vendor" ? (
                <Badge variant="outline" className="capitalize">
                  {user.subscriptionPlan} plan
                </Badge>
              ) : null}
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="size-4" aria-hidden="true" />
              Change photo
            </Button>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                disabled={isSaving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input id="email" value={user.email} readOnly disabled className="pl-10" />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-dashed bg-muted/40 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <Lock className="size-3.5" aria-hidden="true" />
              Managed by WedPlan
            </p>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Account role</dt>
                <dd className="mt-0.5 font-medium text-foreground">{ROLE_LABELS[user.role]}</dd>
              </div>
              {user.role === "vendor" ? (
                <div>
                  <dt className="text-muted-foreground">Subscription plan</dt>
                  <dd className="mt-0.5 font-medium text-foreground capitalize">
                    {user.subscriptionPlan}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              Changes are saved to your WedPlan account only.
            </p>
            <Button type="submit" disabled={isSaving || (!hasChanges && !imageFile)} className="sm:w-auto">
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" /> Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
