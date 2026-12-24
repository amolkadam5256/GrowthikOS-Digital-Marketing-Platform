// ── Enterprise Module Framework – API Client ────────────────────────────────
// Reusable, typed API client for all modules. Supports CRUD, pagination,
// filtering, sorting, search, bulk actions, caching, and error handling.

import { getApiBaseUrl } from "@/services/api";
import type { TableState, SortDirection } from "./types";

// ── Base API Client ─────────────────────────────────────────────────────────
export type ApiRequestInit = RequestInit & {
  params?: Record<string, string | number | boolean | undefined>;
};

export class ModuleApiClient {
  private baseUrl: string;
  private moduleSlug: string;

  constructor(moduleSlug: string, apiBaseUrl?: string) {
    this.moduleSlug = moduleSlug;
    this.baseUrl = apiBaseUrl ?? `${getApiBaseUrl()}/api/v1/${moduleSlug}`;
  }

  // ── Core Fetch ──────────────────────────────────────────────────────────
  private async request<T>(path: string, init?: ApiRequestInit): Promise<T> {
    const url = new URL(path, this.baseUrl);
    if (init?.params) {
      for (const [key, value] of Object.entries(init.params)) {
        if (value !== undefined) url.searchParams.set(key, String(value));
      }
    }

    const headers = new Headers(init?.headers);
    headers.set("Content-Type", "application/json");

    const response = await fetch(url.toString(), {
      credentials: "include",
      ...init,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ModuleApiError(
        error.detail ?? response.statusText ?? "API request failed",
        response.status,
        this.moduleSlug,
        path
      );
    }

    if (response.status === 204) return undefined as T;
    return response.json();
  }

  // ── CRUD ────────────────────────────────────────────────────────────────
  async list<T>(params?: Record<string, unknown>): Promise<T[]> {
    return this.request<T[]>("/", { params: params as Record<string, string> });
  }

  async get<T>(id: string | number): Promise<T> {
    return this.request<T>(`/${id}`);
  }

  async create<T>(data: Record<string, unknown>): Promise<T> {
    return this.request<T>("/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update<T>(id: string | number, data: Record<string, unknown>): Promise<T> {
    return this.request<T>(`/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async patch<T>(id: string | number, data: Record<string, unknown>): Promise<T> {
    return this.request<T>(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete(id: string | number): Promise<void> {
    return this.request<void>(`/${id}`, { method: "DELETE" });
  }

  // ── Bulk Actions ────────────────────────────────────────────────────────
  async bulkAction<T>(action: string, ids: string[], data?: Record<string, unknown>): Promise<T> {
    return this.request<T>("/bulk", {
      method: "POST",
      body: JSON.stringify({ action, ids, ...data }),
    });
  }

  async bulkDelete(ids: string[]): Promise<void> {
    return this.bulkAction("delete", ids);
  }

  // ── Pagination ──────────────────────────────────────────────────────────
  async paginated<T>(state: TableState): Promise<PaginatedResponse<T>> {
    const params: Record<string, string | number | boolean | undefined> = {
      page: state.page + 1,
      page_size: state.pageSize,
    };

    if (state.search) params.search = state.search;
    if (state.sortColumn && state.sortDirection) {
      params.sort_by = state.sortColumn;
      params.sort_dir = state.sortDirection;
    }

    for (const [key, value] of Object.entries(state.filters)) {
      if (value !== undefined && value !== null && value !== "") {
        params[`filter_${key}`] = String(value);
      }
    }

    return this.request<PaginatedResponse<T>>("/", { params });
  }

  // ── Import / Export ─────────────────────────────────────────────────────
  async importData(file: File, format: string): Promise<ImportResultResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("format", format);

    const headers = new Headers();
    const response = await fetch(`${this.baseUrl}/import`, {
      method: "POST",
      credentials: "include",
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ModuleApiError(error.detail ?? "Import failed", response.status, this.moduleSlug, "/import");
    }

    return response.json();
  }

  async exportData(options: { format: string; columns?: string[]; filters?: Record<string, unknown> }): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/export`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ModuleApiError(error.detail ?? "Export failed", response.status, this.moduleSlug, "/export");
    }

    return response.blob();
  }

  // ── File Upload ─────────────────────────────────────────────────────────
  async upload(file: File, folderId?: string): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);
    if (folderId) formData.append("folder_id", folderId);

    const response = await fetch(`${this.baseUrl}/files/upload`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ModuleApiError(error.detail ?? "Upload failed", response.status, this.moduleSlug, "/files/upload");
    }

    return response.json();
  }

  // ── Custom Endpoints ────────────────────────────────────────────────────
  async getCustom<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    return this.request<T>(path, { params: params as Record<string, string> });
  }

  async postCustom<T>(path: string, data?: Record<string, unknown>): Promise<T> {
    return this.request<T>(path, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async putCustom<T>(path: string, data?: Record<string, unknown>): Promise<T> {
    return this.request<T>(path, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async deleteCustom(path: string): Promise<void> {
    return this.request<void>(path, { method: "DELETE" });
  }
}

// ── Response Types ──────────────────────────────────────────────────────────
export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ImportResultResponse = {
  total: number;
  success: number;
  failed: number;
  errors: { row: number; field: string; message: string }[];
};

export type FileUploadResponse = {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
};

// ── Error Class ─────────────────────────────────────────────────────────────
export class ModuleApiError extends Error {
  status: number;
  moduleSlug: string;
  path: string;

  constructor(message: string, status: number, moduleSlug: string, path: string) {
    super(message);
    this.name = "ModuleApiError";
    this.status = status;
    this.moduleSlug = moduleSlug;
    this.path = path;
  }
}

// ── Cache Layer ─────────────────────────────────────────────────────────────
type CacheEntry<T> = {
  data: T;
  timestamp: number;
  ttl: number;
};

const apiCache = new Map<string, CacheEntry<unknown>>();

export function getCachedData<T>(key: string): T | null {
  const entry = apiCache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > entry.ttl) {
    apiCache.delete(key);
    return null;
  }
  return entry.data;
}

export function setCachedData<T>(key: string, data: T, ttl = 60_000): void {
  apiCache.set(key, { data, timestamp: Date.now(), ttl });
}

export function invalidateCache(pattern?: string): void {
  if (!pattern) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (key.includes(pattern)) apiCache.delete(key);
  }
}

// ── Factory ─────────────────────────────────────────────────────────────────
const clients = new Map<string, ModuleApiClient>();

export function getModuleApiClient(moduleSlug: string, baseUrl?: string): ModuleApiClient {
  const key = baseUrl ? `${moduleSlug}:${baseUrl}` : moduleSlug;
  if (!clients.has(key)) {
    clients.set(key, new ModuleApiClient(moduleSlug, baseUrl));
  }
  return clients.get(key)!;
}
