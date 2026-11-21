// Cookie names and helpers shared by the proxy and the server code.
// Tokens live only in httpOnly cookies, so browser JavaScript can never read them.
import type { Role } from "@/lib/types";

export const ACCESS_COOKIE = "rh_access";
export const REFRESH_COOKIE = "rh_refresh";
export const USER_COOKIE = "rh_user";

// Matches the backend default REFRESH_TOKEN_EXPIRES_DAYS (7)
export const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

export const BACKEND_API_URL = (
  process.env.BACKEND_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export type JwtClaims = {
  userId: string;
  role: Role;
  tokenVersion: number;
  exp: number;
};

// Reads the payload only. The backend verifies the signature on every request;
// the frontend uses the claims just to pick menus and redirects.
export function decodeJwt(token: string): JwtClaims | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const claims = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as JwtClaims;
    return claims.userId && claims.role && claims.exp ? claims : null;
  } catch {
    return null;
  }
}

// Seconds the access token still has, used as the cookie's max age
export function secondsLeft(token: string): number {
  const claims = decodeJwt(token);
  return claims ? Math.max(0, claims.exp - Math.floor(Date.now() / 1000)) : 0;
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
