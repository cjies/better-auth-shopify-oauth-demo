import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    const currentUrl = new URL(request.url);
    const loginUrl = new URL("/login", currentUrl);
    loginUrl.searchParams.append("redirect", currentUrl.pathname);

    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/account"],
};
