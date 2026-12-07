"use client";
import { useRouter } from "next/navigation";

export function useCerrarSesion() {
  const router = useRouter();
  return async function salir() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };
}
