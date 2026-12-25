import "server-only";
import { auth } from "@clerk/nextjs/server";

const DEFAULT_TIMEOUT_MS = 4_000;

export type ApiErrorKind =
  | "configuration"
  | "timeout"
  | "network"
  | "http"
  | "response";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: ApiErrorKind,
    readonly status?: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface LiveHealthResponse {
  status: "healthy";
}

export interface DependencyHealthResponse {
  status: "healthy" | "unavailable";
}

export interface ReadinessHealthResponse {
  status: "ready" | "unavailable";
  dependencies: {
    postgresql: DependencyHealthResponse;
    redis: DependencyHealthResponse;
  };
}

export interface AuthenticatedIdentityResponse {
  user_id: string;
  session_id: string;
}

export type OnboardingPreference = "connect_accounts" | "import_statements" | "explore_demo" | "skip";

export interface OnboardingStateResponse {
  completed: boolean;
  preference: OnboardingPreference | null;
  selected_at: string | null;
  completed_at: string | null;
}

function getApiBaseUrl(): URL {
  const configuredUrl = process.env.AFIP_API_BASE_URL;

  if (!configuredUrl) {
    throw new ApiError(
      "AFIP_API_BASE_URL is not configured.",
      "configuration",
    );
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new ApiError(
      "AFIP_API_BASE_URL must be a valid absolute URL.",
      "configuration",
    );
  }

  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username ||
    url.password
  ) {
    throw new ApiError(
      "AFIP_API_BASE_URL must use HTTP or HTTPS and must not include credentials.",
      "configuration",
    );
  }

  return url;
}

export async function apiGet<T>(
  path: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const requestPath = path.replace(/^\/+/, "");
  const url = new URL(requestPath, `${baseUrl.toString().replace(/\/+$/, "")}/`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    let body: unknown;
    try {
      const responseText = await response.text();
      if (responseText) {
        body = JSON.parse(responseText);
      }
    } catch {
      if (response.ok) {
        throw new ApiError(
          "The API returned an invalid response.",
          "response",
          response.status,
        );
      }
    }

    if (!response.ok) {
      throw new ApiError(
        `The API request failed with HTTP ${response.status}.`,
        "http",
        response.status,
        body,
      );
    }

    if (body === undefined) {
      throw new ApiError(
        "The API returned an empty response.",
        "response",
        response.status,
      );
    }

    return body as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (controller.signal.aborted) {
      throw new ApiError("The API request timed out.", "timeout");
    }

    if (error instanceof TypeError) {
      throw new ApiError("The API could not be reached.", "network");
    }

    throw new ApiError("The API request failed unexpectedly.", "network");
  } finally {
    clearTimeout(timeout);
  }
}
export async function authenticatedApiGet<T>(path: string): Promise<T> {
  const session = await auth();
  if (!session.userId) throw new ApiError("A Clerk session is required.", "http", 401);
  const token = await session.getToken();
  if (!token) throw new ApiError("A Clerk session token is unavailable.", "http", 401);
  return requestAuthenticated<T>(path, token, "GET");
}

export async function authenticatedApiPost<T>(path: string): Promise<T> {
  return authenticatedApiMutation<T>(path, "POST");
}

export async function authenticatedApiPut<T>(path: string, body: unknown): Promise<T> {
  return authenticatedApiMutation<T>(path, "PUT", body);
}

export async function authenticatedApiPostJson<T>(path: string, body: unknown): Promise<T> {
  return authenticatedApiMutation<T>(path, "POST", body);
}

async function authenticatedApiMutation<T>(path: string, method: "POST" | "PUT", body?: unknown): Promise<T> {
  const session = await auth();
  if (!session.userId) throw new ApiError("A Clerk session is required.", "http", 401);
  const token = await session.getToken();
  if (!token) throw new ApiError("A Clerk session token is unavailable.", "http", 401);
  return requestAuthenticated<T>(path, token, method, body);
}

async function requestAuthenticated<T>(path: string, token: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = new URL(path.replace(/^\/+/, ""), `${baseUrl.toString().replace(/\/+$/, "")}/`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) throw new ApiError(`The API request failed with HTTP ${response.status}.`, "http", response.status);
    return await response.json() as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) throw new ApiError("The API request timed out.", "timeout");
    throw new ApiError("The API could not be reached.", "network");
  } finally { clearTimeout(timeout); }
}
