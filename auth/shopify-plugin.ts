import { genericOAuth, customSession } from "better-auth/plugins";
import type { GenericOAuthConfig } from "better-auth/plugins/generic-oauth";
import { getAccountCookie } from "better-auth/cookies";

// for userinfo solution 1
const customerGqlQuery = `#graphql
  query CustomerForSession {
    customer {
      id
      displayName
      emailAddress {
          emailAddress
      }
    }
  }
`;
interface CustomerGqlSchema {
  id: string;
  displayName: string;
  emailAddress: {
    emailAddress: string;
  };
}

// for userinfo solution 2
// interface ShopifyOAuthProfile {
//   id: number; // numeric customer id
//   image?: string;
//   shopId: number;
//   cid: string;
//   iat: number; // timestamp
//   exp: number; // timestamp
//   iss: string;
//   sub: number; // numeric customer id
//   sid: string;
//   email: string;
//   email_verified: boolean;
//   aud: string;
// }

interface ShopifyPluginOptions {
  clientId: string;
  clientSecret: string;
  shopDomain: string;
}

export function shopifyPlugin({
  clientId,
  clientSecret,
  shopDomain,
}: ShopifyPluginOptions) {
  const oauthConfig: GenericOAuthConfig = {
    providerId: "shopify",
    clientId,
    clientSecret,
    discoveryUrl: `https://${shopDomain}/.well-known/openid-configuration`,
    scopes: ["openid", "email", "customer-account-api:full"],

    // solution 1: fetch user info from Customer Account API
    getUserInfo: async (tokens) => {
      if (!tokens.accessToken) {
        throw new Error("Shopify access token is missing");
      }

      // discover graphql API endpoint
      const configResp = await fetch(
        `https://${shopDomain}/.well-known/customer-account-api`,
      );
      if (!configResp.ok) {
        throw new Error(
          `Failed to discover Shopify Customer Account API config: ${configResp.status} ${await configResp.text()}`,
        );
      }
      const graphqlEndpoint = (await configResp.json()).graphql_api as string;

      // fetch customer information from Customer Account API
      const customerResp = await fetch(graphqlEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: tokens.accessToken,
        },
        body: JSON.stringify({
          operationName: "CustomerForSession",
          query: customerGqlQuery,
          variables: {},
        }),
      });

      if (!customerResp.ok) {
        throw new Error(
          `Shopify customer account error ${customerResp.status} ${await customerResp.text()}`,
        );
      }

      const { data } = (await customerResp.json()) as {
        data: {
          customer: CustomerGqlSchema;
        };
      };

      return {
        id: data.customer.id,
        name: data.customer.displayName,
        email: data.customer.emailAddress.emailAddress,
        emailVerified: true,
      };
    },

    // solution 2: map OAuth profile to user info (name is not provided in profile)
    // mapProfileToUser: async (profile) => {
    //   const shopifyProfile = profile as unknown as ShopifyOAuthProfile;
    //   return {
    //     id: `gid://shopify/Customer/${shopifyProfile.id}`,
    //     name: shopifyProfile.email, // name is not provided in profile, use email instead
    //     email: shopifyProfile.email,
    //     emailVerified: shopifyProfile.email_verified,
    //   };
    // },
  };

  // extract shopify customer id to session
  const customSessionPlugin = customSession(async ({ user, session }, ctx) => {
    const account = await getAccountCookie(ctx);

    return {
      user: {
        ...user,
        shopifyCustomerId: account?.accountId,
      },
      session,
    };
  });

  return [genericOAuth({ config: [oauthConfig] }), customSessionPlugin];
}
