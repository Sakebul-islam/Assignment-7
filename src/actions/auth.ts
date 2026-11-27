"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, failState, toActionState } from "@/lib/api";
import { compact, safeNextPath, text } from "@/lib/form-data";
import {
  clearSession,
  getRefreshToken,
  saveProfile,
  saveTokens,
} from "@/lib/session";
import type {
  ActionState,
  AuthResult,
  RegisterResult,
  Role,
  TokenPair,
} from "@/lib/types";

// E02
export async function loginAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<AuthResult>("/auth/login", {
    method: "POST",
    token: null,
    body: {
      email: text(formData, "email") ?? "",
      password: formData.get("password") ?? "",
    },
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  await saveProfile(response.data.user);
  redirect(safeNextPath(formData.get("next")));
}

// One-click demo login. Credentials come from server-only env vars, never from the client.
const DEMO_ACCOUNT_ENV: Record<
  Role,
  { email: string; password: string; home: string }
> = {
  ADMIN: {
    email: "DEMO_ADMIN_EMAIL",
    password: "DEMO_ADMIN_PASSWORD",
    home: "/dashboard/admin",
  },
  OWNER: {
    email: "DEMO_OWNER_EMAIL",
    password: "DEMO_OWNER_PASSWORD",
    home: "/dashboard/properties",
  },
  TENANT: {
    email: "DEMO_TENANT_EMAIL",
    password: "DEMO_TENANT_PASSWORD",
    home: "/dashboard",
  },
};

export async function demoLoginAction(role: Role): Promise<ActionState> {
  const keys = DEMO_ACCOUNT_ENV[role];
  const email = process.env[keys.email];
  const password = process.env[keys.password];
  if (!email || !password) {
    return failState(
      `Demo login is not set up for the ${role.toLowerCase()} role`,
    );
  }

  const response = await api<AuthResult>("/auth/login", {
    method: "POST",
    token: null,
    body: { email, password },
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  await saveProfile(response.data.user);
  redirect(keys.home);
}

// E01 — creates an unverified account and sends a Gmail OTP
export async function registerAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<RegisterResult>("/auth/register", {
    method: "POST",
    token: null,
    body: compact({
      name: text(formData, "name") ?? "",
      email: text(formData, "email") ?? "",
      password: formData.get("password") ?? "",
      role: text(formData, "role"),
      phone: text(formData, "phone"),
      gender: text(formData, "gender"),
    }),
  });
  if (!response.success) return toActionState(response);

  redirect(`/register/verify?email=${encodeURIComponent(response.data.email)}`);
}

export async function verifyEmailOtpAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<AuthResult>("/auth/email-otp/verify", {
    method: "POST",
    token: null,
    body: {
      email: text(formData, "email") ?? "",
      code: text(formData, "code") ?? "",
    },
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  await saveProfile(response.data.user);
  redirect("/dashboard");
}

export async function resendEmailOtpAction(
  email: string,
  _state: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const response = await api<{ sent: boolean }>("/auth/email-otp/send", {
    method: "POST",
    token: null,
    body: { email },
  });
  return toActionState(response);
}

// E03 — the ID token comes from Google Identity Services in the browser
export async function googleLoginAction(
  idToken: string,
  role?: "TENANT" | "OWNER",
): Promise<ActionState> {
  const response = await api<AuthResult>("/auth/google", {
    method: "POST",
    token: null,
    body: compact({ idToken, role }),
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  await saveProfile(response.data.user);
  redirect("/dashboard");
}

// E05
export async function logoutAction() {
  const refreshToken = await getRefreshToken();
  if (refreshToken) {
    await api("/auth/logout", {
      method: "POST",
      token: null,
      body: { refreshToken },
    });
  }
  await clearSession();
  redirect("/login");
}

// E06 — the API ends every other session and returns a fresh token pair
export async function changePasswordAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const newPassword = formData.get("newPassword");
  if (newPassword !== formData.get("confirmPassword")) {
    return failState("The new passwords do not match");
  }

  const response = await api<TokenPair>("/auth/change-password", {
    method: "PATCH",
    body: compact({
      currentPassword: formData.get("currentPassword") || undefined,
      newPassword,
    }),
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  refresh();
  return toActionState(response);
}

// E04 — manual check from the profile page (the proxy normally does this on its own)
export async function refreshTokensAction(): Promise<ActionState> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return failState("No refresh token cookie");

  const response = await api<TokenPair>("/auth/refresh-token", {
    method: "POST",
    token: null,
    body: { refreshToken },
  });
  if (!response.success) return toActionState(response);

  await saveTokens(response.data);
  refresh();
  return toActionState(
    response,
    "Tokens rotated: new access and refresh token saved",
  );
}
