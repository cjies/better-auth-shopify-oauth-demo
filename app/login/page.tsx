"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/auth/client";

export default function LoginPage() {
  const mounted = useRef(false);
  const searchParams = useSearchParams();
  const redirectUrl = searchParams?.get("redirect");

  useEffect(() => {
    if (mounted.current) {
      return;
    }

    mounted.current = true;
    authClient.signIn.oauth2({
      providerId: "shopify",
      callbackURL: redirectUrl ?? undefined,
    });
  }, [redirectUrl]);

  return "loading...";
}
