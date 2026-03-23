"use client";

import Link from "next/link";
import { authClient } from "@/auth/client";

export default function ClientAuthInfo() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <header className="flex p-2 border-b border-black">&nbsp;</header>;
  }

  return (
    <header className="flex p-2 border-b border-black">
      {!session ? (
        <Link href="/login" className="hover:underline">
          Sign in with Shopify
        </Link>
      ) : (
        <>
          <span>{`Hello, ${session.user?.name}`}</span>
          <div className="ml-auto flex gap-2">
            <Link href="/account" className="hover:underline">
              Account
            </Link>
            <Link href="/logout" className="ml-auto hover:underline">
              Logout
            </Link>
          </div>
        </>
      )}
    </header>
  );
}
