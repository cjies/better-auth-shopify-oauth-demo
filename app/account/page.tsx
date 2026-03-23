"use server";

import { headers } from "next/headers";
import { auth } from "@/auth";

export default async function AccountPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return "no session";
  }

  return <pre className="p-2">{JSON.stringify(session, null, 4)}</pre>;
}
