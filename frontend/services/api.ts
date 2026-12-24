export function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const response = await fetch(new URL(path, getApiBaseUrl()).toString(), {
    credentials: "include",
    ...init,
    headers,
  });
  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new Error(
      json.detail ?? response.statusText ?? "API request failed"
    );
  }
  return response.json();
}
