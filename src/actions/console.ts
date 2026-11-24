"use server";

import { cookies } from "next/headers";
import { ACCESS_COOKIE, BACKEND_API_URL } from "@/lib/auth-cookies";

export type ConsoleRequest = {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  body: string;
  withToken: boolean;
};

export type ConsoleResult = {
  status: number;
  durationMs: number;
  url: string;
  body: string;
};

const METHODS = new Set(["GET", "POST", "PATCH", "PUT", "DELETE"]);

// Sends one raw request to the API. Only paths under BACKEND_API_URL are allowed,
// so this cannot be used to call any other host.
export async function sendConsoleRequest(
  request: ConsoleRequest,
): Promise<ConsoleResult> {
  const path = request.path.trim();
  if (
    !METHODS.has(request.method) ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("..")
  ) {
    return {
      status: 0,
      durationMs: 0,
      url: path,
      body: "Path must start with a single / (for example /rooms?limit=5)",
    };
  }

  const url = `${BACKEND_API_URL}${path}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = request.withToken
    ? (await cookies()).get(ACCESS_COOKIE)?.value
    : undefined;
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: string | undefined;
  if (request.method !== "GET" && request.body.trim()) {
    try {
      JSON.parse(request.body);
    } catch {
      return {
        status: 0,
        durationMs: 0,
        url,
        body: "The request body is not valid JSON",
      };
    }
    headers["Content-Type"] = "application/json";
    body = request.body;
  }

  const started = performance.now();
  try {
    const response = await fetch(url, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
    const text = await response.text();
    let pretty = text;
    try {
      pretty = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // not JSON: show as is
    }
    return {
      status: response.status,
      durationMs: Math.round(performance.now() - started),
      url,
      body: pretty,
    };
  } catch {
    return {
      status: 0,
      durationMs: Math.round(performance.now() - started),
      url,
      body: `Cannot reach ${BACKEND_API_URL}`,
    };
  }
}
