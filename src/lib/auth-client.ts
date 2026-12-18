import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL,
  // BetterAuth is mounted on the server at /api/auth/*.
  basePath: "/api/auth",
  plugins: [jwtClient()],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession["user"];
