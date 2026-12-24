export function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

/** The API sends a sentence, or a list of field problems. */
export function errorMessage(body: unknown, fallback: string): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") {
    const field = detail[0].loc?.at(-1);
    return typeof field === "string" ? `${field.replaceAll("_", " ")}: ${detail[0].msg}` : detail[0].msg;
  }
  return fallback;
}

let renewal: Promise<boolean> | null = null;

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
  const send = () =>
    fetch(new URL(path, getApiBaseUrl()).toString(), { credentials: "include", ...init, headers });

  let response = await send();
  if (response.status === 401 && typeof window !== "undefined" && (await renewLogin())) {
    response = await send();
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(errorMessage(body, response.statusText || "Something went wrong."), response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
