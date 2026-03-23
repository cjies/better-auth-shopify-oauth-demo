import { createAuthClient } from "better-auth/react";
import {
  genericOAuthClient,
  customSessionClient,
} from "better-auth/client/plugins";
import type { auth } from "./index";

export const authClient = createAuthClient({
  plugins: [genericOAuthClient(), customSessionClient<typeof auth>()],
});
