import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import {
  ACCESS_COOKIE,
  cookieOptions,
  decodeJwt,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  secondsLeft,
  USER_COOKIE,
} from "@/lib/auth-cookies";
import type { Role, User } from "@/lib/types";

export type Session = {
  userId: string;
  role: Role;
  name: string;
  email: string;
  avatarUrl: string | null;
  accessToken: string;
};

type StoredProfile = Pick<User, "name" | "email" | "avatarUrl">;

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;

  const claims = decodeJwt(accessToken);
  if (!claims) return null;

  let profile: Partial<StoredProfile> = {};
  try {
    profile = JSON.parse(
      store.get(USER_COOKIE)?.value ?? "{}",
    ) as Partial<StoredProfile>;
  } catch {
    profile = {};
  }

  return {
    userId: claims.userId,
    role: claims.role,
    name: profile.name ?? "Signed-in user",
    email: profile.email ?? "",
    avatarUrl: profile.avatarUrl ?? null,
    accessToken,
  };
}

// Fresh profile for the header and sidebar. The rh_user cookie can lag behind
// avatar or name changes, so read the current user from the API instead.
export async function getSessionUser(): Promise<{
  session: Session;
  user: User | null;
} | null> {
  const session = await getSession();
  if (!session) return null;
  const response = await api<User>("/users/me", {
    token: session.accessToken,
  });
  return { session, user: response.success ? response.data : null };
}

// For pages behind a role. The proxy already sends signed-out visitors to /login.
export async function requireSession(...roles: Role[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (roles.length && !roles.includes(session.role)) redirect("/dashboard");
  return session;
}

// Only callable from Server Actions (cookies can be written there)
export async function saveTokens(tokens: {
  accessToken: string;
  refreshToken: string;
}) {
  const store = await cookies();
  store.set(
    ACCESS_COOKIE,
    tokens.accessToken,
    cookieOptions(secondsLeft(tokens.accessToken)),
  );
  store.set(
    REFRESH_COOKIE,
    tokens.refreshToken,
    cookieOptions(REFRESH_MAX_AGE),
  );
}

export async function saveProfile(user: StoredProfile) {
  const store = await cookies();
  const profile: StoredProfile = {
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
  };
  store.set(
    USER_COOKIE,
    JSON.stringify(profile),
    cookieOptions(REFRESH_MAX_AGE),
  );
}

export async function getRefreshToken() {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

export async function clearSession() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
  store.delete(USER_COOKIE);
}
