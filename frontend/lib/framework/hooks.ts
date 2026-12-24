// ── Enterprise Module Framework – Hooks ─────────────────────────────────────
// Reusable React hooks for any module. Provides module context, data fetching,
// CRUD operations, search, notifications, activity, and file management.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ModuleManifest,
  ModuleContext,
  ModulePermission,
  PlanTier,
  ActivityEntry,
  ModuleNotification,
  FileEntry,
  SearchFilter,
  SavedSearch,
  SearchSuggestion,
  AnalyticsMetric,
  BreadcrumbItem,
  ModuleNavItem,
} from "./types";
import { getModule, buildModuleContext, getAllModules } from "./registry";
import { getModuleApiClient, type PaginatedResponse, type ModuleApiError } from "./api-client";
import { useModuleStore, type ViewMode } from "./module-store";

// ── useModule ───────────────────────────────────────────────────────────────
export function useModule(slug: string, userPlan: PlanTier = "free", permissions: ModulePermission[] = []) {
  const manifest = getModule(slug);
  const context = useMemo(
    () => (manifest ? buildModuleContext(slug, userPlan, permissions) : null),
    [slug, userPlan, permissions, manifest]
  );

  return {
    manifest: manifest ?? null,
    context,
    isActive: context?.isActive ?? false,
    isLoading: !manifest,
  };
}

// ── useModuleData ───────────────────────────────────────────────────────────
export function useModuleData<T extends Record<string, unknown>>(moduleSlug: string) {
  const store = useModuleStore(moduleSlug);
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);
  const [error, setError] = useState<ModuleApiError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [items, setItems] = useState<T[]>([]);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const state = store.getTableState();

    client
      .paginated<T>(state)
      .then((response) => {
        if (!cancelled) {
          setItems(response.items);
          setTotalItems(response.total);
          setError(null);
          store.setItems(response.items as Record<string, unknown>[], response.total);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err as ModuleApiError);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.page, store.pageSize, store.search, store.sortColumn, store.sortDirection, store.filters, client]);

  const refresh = useCallback(() => {
    const state = store.getTableState();
    client.paginated<T>(state).then((response) => {
      setItems(response.items);
      setTotalItems(response.total);
    }).catch((err) => setError(err as ModuleApiError));
  }, [client, store]);

  return { items, totalItems, isLoading, error, refresh };
}

// ── useModuleCRUD ───────────────────────────────────────────────────────────
export function useModuleCRUD<T extends Record<string, unknown>>(moduleSlug: string) {
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);
  const store = useModuleStore(moduleSlug);
  const [error, setError] = useState<ModuleApiError | null>(null);

  const createItem = useCallback(
    async (data: Record<string, unknown>) => {
      store.setSaving(true);
      try {
        const result = await client.create<T>(data);
        return result;
      } catch (err) {
        setError(err as ModuleApiError);
        throw err;
      } finally {
        store.setSaving(false);
      }
    },
    [client, store]
  );

  const updateItem = useCallback(
    async (id: string | number, data: Record<string, unknown>) => {
      store.setSaving(true);
      try {
        return await client.update<T>(id, data);
      } catch (err) {
        setError(err as ModuleApiError);
        throw err;
      } finally {
        store.setSaving(false);
      }
    },
    [client, store]
  );

  const deleteItem = useCallback(
    async (id: string | number) => {
      try {
        await client.delete(id);
      } catch (err) {
        setError(err as ModuleApiError);
        throw err;
      }
    },
    [client]
  );

  const bulkDelete = useCallback(
    async (ids: string[]) => {
      try {
        await client.bulkDelete(ids);
        store.clearSelection();
      } catch (err) {
        setError(err as ModuleApiError);
        throw err;
      }
    },
    [client, store]
  );

  return { createItem, updateItem, deleteItem, bulkDelete, error, isSaving: store.isSaving };
}

// ── useModuleSearch ─────────────────────────────────────────────────────────
export function useModuleSearch(moduleSlug: string, filters?: SearchFilter[]) {
  const store = useModuleStore(moduleSlug);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);

  const search = useCallback((query: string) => {
    store.setSearch(query);
  }, [store]);

  const setFilter = useCallback(
    (key: string, value: unknown) => {
      store.setFilter(key, value);
    },
    [store]
  );

  const clearFilters = useCallback(() => {
    store.clearFilters();
  }, [store]);

  const saveSearch = useCallback(
    (label: string) => {
      const saved: SavedSearch = {
        id: `search-${Date.now()}`,
        label,
        query: store.search,
        filters: { ...store.filters },
        moduleSlug,
        createdAt: new Date().toISOString(),
      };
      setSavedSearches((prev) => [saved, ...prev]);
      return saved;
    },
    [store, moduleSlug]
  );

  const loadSearch = useCallback(
    (saved: SavedSearch) => {
      store.setSearch(saved.query);
      store.setFilters(saved.filters);
    },
    [store]
  );

  return {
    search,
    query: store.search,
    filters: store.filters,
    activeFilters: filters ?? [],
    setFilter,
    clearFilters,
    suggestions,
    savedSearches,
    saveSearch,
    loadSearch,
  };
}

// ── useModuleNotifications ──────────────────────────────────────────────────
export function useModuleNotifications(moduleSlug: string) {
  const [notifications, setNotifications] = useState<ModuleNotification[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addNotification = useCallback((notification: ModuleNotification) => {
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const connectWebSocket = useCallback(
    (url: string) => {
      if (typeof window === "undefined") return;
      const socket = new WebSocket(url);
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "notification" && data.moduleSlug === moduleSlug) {
            addNotification(data.notification);
          }
        } catch {
          // ignore parse errors
        }
      };
      setWs(socket);
      return socket;
    },
    [moduleSlug, addNotification]
  );

  useEffect(() => {
    return () => {
      ws?.close();
    };
  }, [ws]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllRead,
    addNotification,
    connectWebSocket,
  };
}

// ── useModuleActivity ───────────────────────────────────────────────────────
export function useModuleActivity(moduleSlug: string) {
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);

  const fetchActivities = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await client.getCustom<ActivityEntry[]>("/activities");
      setActivities(data);
    } catch {
      // silently handle
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const logActivity = useCallback(
    async (entry: Omit<ActivityEntry, "id" | "createdAt" | "moduleSlug">) => {
      try {
        await client.postCustom("/activities", entry);
        fetchActivities();
      } catch {
        // silently handle
      }
    },
    [client, fetchActivities]
  );

  return { activities, isLoading, fetchActivities, logActivity };
}

// ── useModuleFiles ──────────────────────────────────────────────────────────
export function useModuleFiles(moduleSlug: string) {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await client.getCustom<FileEntry[]>("/files");
      setFiles(data);
    } catch {
      // silently handle
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  const uploadFile = useCallback(
    async (file: File, folderId?: string) => {
      const result = await client.upload(file, folderId);
      fetchFiles();
      return result;
    },
    [client, fetchFiles]
  );

  const deleteFile = useCallback(
    async (id: string) => {
      await client.deleteCustom(`/files/${id}`);
      fetchFiles();
    },
    [client, fetchFiles]
  );

  return { files, isLoading, fetchFiles, uploadFile, deleteFile };
}

// ── useModulePermissions ────────────────────────────────────────────────────
export function useModulePermissions(moduleSlug: string, userPermissions: ModulePermission[]) {
  const manifest = getModule(moduleSlug);

  const hasPermission = useCallback(
    (permission: ModulePermission) => {
      if (!manifest) return false;
      return manifest.permissions.includes(permission) && userPermissions.includes(permission);
    },
    [manifest, userPermissions]
  );

  const canRead = hasPermission("read");
  const canWrite = hasPermission("write");
  const canDelete = hasPermission("delete");
  const canExport = hasPermission("export");
  const canImport = hasPermission("import");
  const canAdmin = hasPermission("admin");

  return { hasPermission, canRead, canWrite, canDelete, canExport, canImport, canAdmin };
}

// ── useBreadcrumbs ──────────────────────────────────────────────────────────
export function useBreadcrumbs(
  manifest: ModuleManifest | null,
  currentSection?: string
): BreadcrumbItem[] {
  return useMemo(() => {
    if (!manifest) return [{ label: "Dashboard", href: "/dashboard" }];

    const crumbs: BreadcrumbItem[] = [
      { label: "Dashboard", href: "/dashboard" },
      { label: manifest.name, href: manifest.route },
    ];

    if (currentSection) {
      const nav = manifest.navigation.find((n) => n.slug === currentSection);
      if (nav) {
        crumbs.push({ label: nav.label });
      }
    }

    return crumbs;
  }, [manifest, currentSection]);
}

// ── useModuleAnalytics ──────────────────────────────────────────────────────
export function useModuleAnalytics(moduleSlug: string) {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await client.getCustom<AnalyticsMetric[]>("/analytics/metrics");
      setMetrics(data);
    } catch {
      // silently handle
    } finally {
      setIsLoading(false);
    }
  }, [client]);

  return { metrics, isLoading, fetchMetrics };
}

// ── useAutoSave ─────────────────────────────────────────────────────────────
export function useAutoSave(
  moduleSlug: string,
  data: Record<string, unknown>,
  debounceMs = 2000
) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const client = useMemo(() => getModuleApiClient(moduleSlug), [moduleSlug]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await client.putCustom("/autosave", data);
        setLastSaved(new Date().toISOString());
      } catch {
        // silently handle
      } finally {
        setIsSaving(false);
      }
    }, debounceMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [data, debounceMs, client]);

  return { isSaving, lastSaved };
}
