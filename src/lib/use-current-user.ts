"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useCurrentUser() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (!isPending && !session) router.replace("/sign-in");
  }, [isPending, router, session]);
  return {
    isLoaded: !isPending,
    isSignedIn: Boolean(session?.user),
    user: session?.user ?? null,
  };
}
