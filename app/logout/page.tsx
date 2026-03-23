"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/auth/client";

export default function LogoutPage() {
  const mounted = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (mounted.current) {
      return;
    }

    mounted.current = true;
    const logout = async () => {
      const accessToken = await authClient.getAccessToken({
        providerId: "shopify",
      });
      const idToken = accessToken.data?.idToken;

      if (!idToken) {
        console.error("id token is missing");
        return;
      }

      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.replace(`/api/auth/logout?id_token=${idToken}`);
          },
          onError: (error) => {
            console.log("sign out error", error);
          },
        },
      });
    };
    logout();
  });

  return "loading...";
}
