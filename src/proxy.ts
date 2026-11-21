import { type NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  BACKEND_API_URL,
  cookieOptions,
  decodeJwt,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  secondsLeft,
  USER_COOKIE,
} from "@/lib/auth-cookies";
import type { Role, TokenPair } from "@/lib/types";

type RefreshOutcome =
  | { kind: "ok"; tokens: TokenPair }
  | { kind: "invalid" }
  | { kind: "offline" };

// The backend rotates refresh tokens and treats a second use of the same token as theft
// (it then ends every session). Several requests can arrive at once with the same expired
// access token (page + prefetches), so they share one refresh call, and a request that
// still carries the old token for a short while gets the same new pair.
const REUSE_WINDOW_MS = 60_000;
const recentRefreshes = new Map<
  string,
  { at: number; outcome: Promise<RefreshOutcome> }
>();

function refreshOnce(refreshToken: string): Promise<RefreshOutcome> {
  const now = Date.now();
  for (const [token, entry] of recentRefreshes) {
    if (now - entry.at > REUSE_WINDOW_MS) recentRefreshes.delete(token);
  }

  const existing = recentRefreshes.get(refreshToken);
  if (existing) return existing.outcome;

  const outcome = fetch(`${BACKEND_API_URL}/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  })
    .then(async (response): Promise<RefreshOutcome> => {
      if (!response.ok) return { kind: "invalid" };
      const json = (await response.json()) as { data: TokenPair };
      return { kind: "ok", tokens: json.data };
    })
    .catch((): RefreshOutcome => {
      // Backend unreachable: keep the cookies and allow a retry on the next request
      recentRefreshes.delete(refreshToken);
      return { kind: "offline" };
    });

  recentRefreshes.set(refreshToken, { at: now, outcome });
  return outcome;
}

const SIGNED_OUT_ONLY = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  // Refresh 30 seconds early so a request never reaches the API with a token about to expire
  const claims = accessToken ? decodeJwt(accessToken) : null;
  const isFresh = claims !== null && claims.exp * 1000 - Date.now() > 30_000;

  let role: Role | null = isFresh ? claims.role : null;
  let newTokens: TokenPair | null = null;
  let clearCookies = false;

  if (!isFresh && refreshToken) {
    const outcome = await refreshOnce(refreshToken);
    if (outcome.kind === "ok") {
      newTokens = outcome.tokens;
      role = decodeJwt(newTokens.accessToken)?.role ?? null;
      // Server Components and Actions in this same request read the new token
      request.cookies.set(ACCESS_COOKIE, newTokens.accessToken);
      request.cookies.set(REFRESH_COOKIE, newTokens.refreshToken);
    } else if (outcome.kind === "invalid") {
      clearCookies = true;
    } else if (claims) {
      role = claims.role;
    }
  } else if (!isFresh && accessToken) {
    clearCookies = true;
  }

  if (clearCookies) {
    request.cookies.delete(ACCESS_COOKIE);
    request.cookies.delete(REFRESH_COOKIE);
    request.cookies.delete(USER_COOKIE);
  }

  const { pathname, search } = request.nextUrl;
  let response: NextResponse;

  if (pathname.startsWith("/dashboard") && !role) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    response = NextResponse.redirect(loginUrl);
  } else if (pathname.startsWith("/dashboard/admin") && role !== "ADMIN") {
    response = NextResponse.redirect(new URL("/dashboard", request.url));
  } else if (pathname.startsWith("/dashboard/earnings") && role !== "OWNER") {
    response = NextResponse.redirect(new URL("/dashboard", request.url));
  } else if (SIGNED_OUT_ONLY.includes(pathname) && role) {
    response = NextResponse.redirect(new URL("/dashboard", request.url));
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  if (newTokens) {
    response.cookies.set(
      ACCESS_COOKIE,
      newTokens.accessToken,
      cookieOptions(secondsLeft(newTokens.accessToken)),
    );
    response.cookies.set(
      REFRESH_COOKIE,
      newTokens.refreshToken,
      cookieOptions(REFRESH_MAX_AGE),
    );
  }
  if (clearCookies) {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    response.cookies.delete(USER_COOKIE);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)",
  ],
};
