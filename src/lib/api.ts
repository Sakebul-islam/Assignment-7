import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, BACKEND_API_URL } from "@/lib/auth-cookies";
import type { ActionState, ApiResponse } from "@/lib/types";

type QueryValue = string | number | boolean | undefined | null;

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  form?: FormData;
  query?: Record<string, QueryValue>;
  // undefined = use the signed-in user's token, null = send no token
  token?: string | null;
};

export function buildQuery(query: Record<string, QueryValue> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

// Calls the RoomMate Hub API and always returns the API envelope.
// It never throws for HTTP errors, so pages can show the API's own message.
export async function api<T>(
  path: string,
  options: ApiOptions = {},
): Promise<ApiResponse<T>> {
  const token =
    options.token === undefined
      ? (await cookies()).get(ACCESS_COOKIE)?.value
      : options.token;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (options.form) {
    body = options.form;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const url = `${BACKEND_API_URL}${path}${buildQuery(options.query)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return {
      success: false,
      statusCode: 503,
      message: `Cannot reach the API at ${BACKEND_API_URL}. Is the backend running?`,
      data: null as T,
    };
  }

  const text = await response.text();
  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    return {
      success: false,
      statusCode: response.status,
      message: text.slice(0, 200) || response.statusText,
      data: null as T,
    };
  }
}

export function toActionState(
  response: ApiResponse<unknown>,
  successMessage?: string,
): ActionState {
  return {
    ok: response.success,
    message: response.success
      ? (successMessage ?? response.message)
      : response.message,
    errors: response.errors,
    at: Date.now(),
  };
}

export function failState(message: string): ActionState {
  return { ok: false, message, at: Date.now() };
}
