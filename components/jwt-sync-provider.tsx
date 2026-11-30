"use client";
import { useJwtSync } from "@/lib/use-jwt-sync";

export function JwtSyncProvider() {
  useJwtSync();
  return null;
}