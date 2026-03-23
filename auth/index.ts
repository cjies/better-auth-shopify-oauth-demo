import { betterAuth } from "better-auth";
import { shopifyPlugin } from "./shopify-plugin";

export const auth = betterAuth({
  plugins: [
    ...shopifyPlugin({
      clientId: process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID,
      clientSecret: process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET,
      shopDomain: process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN,
    }),
  ],
});
