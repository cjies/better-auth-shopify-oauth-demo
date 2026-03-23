import { NextRequest, NextResponse } from "next/server";

const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL;
const SHOP_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN;

// make sure this route is not statically optimized on Netlify
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const redirectUrl = BETTER_AUTH_URL || "/";

  try {
    const searchParams = req.nextUrl.searchParams;
    const idToken = searchParams.get("id_token");

    if (!idToken) {
      console.error("auth logout: id_token is missing, redirect to home");
      return NextResponse.redirect(redirectUrl);
    }

    const discoveryUrl = `https://${SHOP_DOMAIN}/.well-known/openid-configuration`;
    const openidConfig = await fetch(discoveryUrl).then((res) => res.json());
    const logoutUrl = new URL(openidConfig.end_session_endpoint);

    logoutUrl.searchParams.append("id_token_hint", idToken);
    logoutUrl.searchParams.append("post_logout_redirect_uri", redirectUrl);

    return NextResponse.redirect(logoutUrl.href, { status: 302 });
  } catch (err) {
    console.error("auth logout:", err);
    return NextResponse.redirect(redirectUrl);
  }
}
