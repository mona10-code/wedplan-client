import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { SessionUser } from "@/lib/session"

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

type UserAvatarProps = {
  user: SessionUser
  size?: "default" | "sm" | "lg"
  className?: string
}

export function UserAvatar({ user, size = "default", className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
      <AvatarFallback className="bg-primary/10 text-[0.7rem] font-semibold text-primary">
        {initials(user.name)}
      </AvatarFallback>
    </Avatar>
  )
}
