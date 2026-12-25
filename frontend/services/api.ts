import { problemText } from "@/lib/whatsapp";

export function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
}

/** Code of an ApiError when no answer came at all. */
export const OFFLINE = "offline";

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

/** The API sends a sentence, or a list of field problems. */
export function errorMessage(body: unknown, fallback: string): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  const message = (detail as { message?: unknown } | null | undefined)?.message;
  if (typeof message === "string") return message;
  const { problem, meta } = (detail ?? {}) as { problem?: unknown; meta?: unknown };
  if (typeof problem === "string") {
    // Only an unknown problem needs Meta's own English sentence.
    return problem === "refused" && typeof meta === "string" && meta ? meta : problemText(problem) ?? fallback;
  }
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") {
    const field = detail[0].loc?.at(-1);
    return typeof field === "string" ? `${field.replaceAll("_", " ")}: ${detail[0].msg}` : detail[0].msg;
  }
  return fallback;
}

let renewal: Promise<boolean> | null = null;

/** Sent when the server no longer accepts this login. DashboardAuthGuard listens. */
export const SIGNED_OUT = "growthikos:signed-out";

/** Organization the person is working in. The server checks that they belong to it. */
function currentOrgId(): string | null {
  try {
    return JSON.parse(localStorage.getItem("growthikos-org") ?? "null")?.state?.currentOrg?.id?.toString() ?? null;
  } catch {
    return null;
  }
}

/** Swap the refresh cookie for a new login. Parallel calls share one request, as each cookie works once. */
function renewLogin(): Promise<boolean> {
  renewal ??= fetch(new URL("/api/v1/auth/refresh", getApiBaseUrl()), {
    method: "POST",
    credentials: "include",
  })
    .then((response) => response.ok, () => false)
    .finally(() => {
      renewal = null;
    });
  return renewal;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (typeof init?.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const orgId = typeof window === "undefined" ? null : currentOrgId();
  if (orgId) headers.set("X-Org-Id", orgId);
  const send = () =>
    fetch(new URL(path, getApiBaseUrl()).toString(), { credentials: "include", ...init, headers }).catch((error) => {
      // The browser only says "Failed to fetch" when the server or the internet is away.
      if (!(error instanceof TypeError)) throw error;
      throw new ApiError("The server cannot be reached. Please try again.", 503, OFFLINE);
    });

  let response = await send();
  // A wrong password is also a 401, so the sign-in calls never try to renew.
  const signingIn = /^\/api\/v1\/auth\/(login|signup|social\/continue)/.test(path);
  if (response.status === 401 && typeof window !== "undefined" && !signingIn) {
    if (await renewLogin()) response = await send();
    if (response.status === 401) window.dispatchEvent(new Event(SIGNED_OUT));
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(errorMessage(body, response.statusText || "Something went wrong."), response.status, body?.detail?.code);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
