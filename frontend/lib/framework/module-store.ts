// ── Enterprise Module Framework – Generic Module Store ──────────────────────
// Auto-generated Zustand store factory for any module. Provides filters,
// search, pagination, sorting, selection, preferences, and view mode.

import { create, type StoreApi } from "zustand";
import { persist } from "zustand/middleware";
import type { TableState, SortDirection } from "./types";

// ── View Mode Type ──────────────────────────────────────────────────────────
export type ViewMode = "table" | "grid" | "kanban" | "calendar";

// ── Module Store State ──────────────────────────────────────────────────────
export type ModuleStoreState = {
  // Table state
  page: number;
  pageSize: number;
  search: string;
  sortColumn: string | null;
  sortDirection: SortDirection;
  filters: Record<string, unknown>;
  selectedKeys: Set<string>;
  visibleColumns: Set<string>;
  viewMode: ViewMode;

  // Loading states
  isLoading: boolean;
  isSaving: boolean;

  // Data
  items: Record<string, unknown>[];
  totalItems: number;
  currentItem: Record<string, unknown> | null;

  // Preferences
  preferences: Record<string, unknown>;

  // Actions
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (search: string) => void;
  setSort: (column: string | null, direction: SortDirection) => void;
  setFilter: (key: string, value: unknown) => void;
  setFilters: (filters: Record<string, unknown>) => void;
  clearFilters: () => void;
  toggleSelection: (key: string) => void;
  selectAll: (keys: string[]) => void;
  clearSelection: () => void;
  setVisibleColumns: (columns: Set<string>) => void;
  setViewMode: (mode: ViewMode) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  setItems: (items: Record<string, unknown>[], total: number) => void;
  setCurrentItem: (item: Record<string, unknown> | null) => void;
  setPreference: (key: string, value: unknown) => void;
  reset: () => void;
  getTableState: () => TableState;
};

// ── Default State ───────────────────────────────────────────────────────────
const defaultState = {
  page: 0,
  pageSize: 25,
  search: "",
  sortColumn: null,
  sortDirection: null as SortDirection,
  filters: {},
  selectedKeys: new Set<string>(),
  visibleColumns: new Set<string>(),
  viewMode: "table" as ViewMode,
  isLoading: false,
  isSaving: false,
  items: [],
  totalItems: 0,
  currentItem: null,
  preferences: {},
};

// ── Store Factory ───────────────────────────────────────────────────────────
const moduleStores = new Map<string, StoreApi<ModuleStoreState>>();

export function createModuleStore(moduleSlug: string): StoreApi<ModuleStoreState> {
  if (moduleStores.has(moduleSlug)) {
    return moduleStores.get(moduleSlug)!;
  }

  const store = create<ModuleStoreState>()(
    persist(
      (set, get) => ({
        ...defaultState,
        selectedKeys: new Set<string>(),
        visibleColumns: new Set<string>(),

        setPage: (page) => set({ page }),
        setPageSize: (pageSize) => set({ pageSize, page: 0 }),
        setSearch: (search) => set({ search, page: 0 }),
        setSort: (sortColumn, sortDirection) => set({ sortColumn, sortDirection }),
        setFilter: (key, value) =>
          set((state) => ({
            filters: { ...state.filters, [key]: value },
            page: 0,
          })),
        setFilters: (filters) => set({ filters, page: 0 }),
        clearFilters: () => set({ filters: {}, page: 0 }),
        toggleSelection: (key) =>
          set((state) => {
            const next = new Set(state.selectedKeys);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return { selectedKeys: next };
          }),
        selectAll: (keys) => set({ selectedKeys: new Set(keys) }),
        clearSelection: () => set({ selectedKeys: new Set() }),
        setVisibleColumns: (visibleColumns) => set({ visibleColumns }),
        setViewMode: (viewMode) => set({ viewMode }),
        setLoading: (isLoading) => set({ isLoading }),
        setSaving: (isSaving) => set({ isSaving }),
        setItems: (items, totalItems) => set({ items, totalItems, isLoading: false }),
        setCurrentItem: (currentItem) => set({ currentItem }),
        setPreference: (key, value) =>
          set((state) => ({
            preferences: { ...state.preferences, [key]: value },
          })),
        reset: () => set({ ...defaultState, selectedKeys: new Set(), visibleColumns: new Set() }),
        getTableState: () => {
          const s = get();
          return {
            page: s.page,
            pageSize: s.pageSize,
            search: s.search,
            sortColumn: s.sortColumn,
            sortDirection: s.sortDirection,
            filters: s.filters,
            selectedKeys: s.selectedKeys,
            visibleColumns: s.visibleColumns,
            viewMode: s.viewMode,
          };
        },
      }),
      {
        name: `growthikos-module-${moduleSlug}`,
        partialize: (state) => ({
          pageSize: state.pageSize,
          viewMode: state.viewMode,
          preferences: state.preferences,
          visibleColumns: state.visibleColumns,
        }),
      }
    )
  );

  moduleStores.set(moduleSlug, store);
  return store;
}

// ── Hook Factory ────────────────────────────────────────────────────────────
export function useModuleStore(moduleSlug: string): ModuleStoreState {
  const store = createModuleStore(moduleSlug);
  return store.getState();
}

// ── Cleanup ─────────────────────────────────────────────────────────────────
export function destroyModuleStore(moduleSlug: string): void {
  moduleStores.delete(moduleSlug);
}

export function getAllModuleStores(): Map<string, StoreApi<ModuleStoreState>> {
  return moduleStores;
}
