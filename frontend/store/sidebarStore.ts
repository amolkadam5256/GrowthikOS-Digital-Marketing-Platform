import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SidebarSection = "favorites" | "modules" | "recent";

export type RecentItem = {
  href: string;
  label: string;
  icon?: string;
  visitedAt: number;
};

type SidebarState = {
  // Collapse / pin behavior
  collapsed: boolean;
  pinned: boolean; // pinned = always show full labels on desktop
  mobileOpen: boolean; // drawer open state for mobile

  // Content state
  favorites: string[]; // module slugs that are favorited
  recents: RecentItem[];
  expandedMenus: Record<string, boolean>; // which parent menus are expanded

  // Search
  searchOpen: boolean; // command palette open

  // Module nav (in-tool contextual sidebar)
  moduleNavCollapsed: boolean; // collapse the in-tool module nav
  moduleNavPinned: boolean; // pin open on desktop

  // Actions
  toggleCollapsed: () => void;
  setCollapsed: (value: boolean) => void;
  togglePinned: () => void;
  setMobileOpen: (value: boolean) => void;
  toggleMobileOpen: () => void;

  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;

  addRecent: (item: Omit<RecentItem, "visitedAt">) => void;
  clearRecents: () => void;

  toggleMenu: (id: string) => void;
  setMenuOpen: (id: string, open: boolean) => void;

  toggleModuleNavCollapsed: () => void;
  setModuleNavCollapsed: (value: boolean) => void;
  toggleModuleNavPinned: () => void;

  setSearchOpen: (value: boolean) => void;
};

const MAX_RECENTS = 8;

/** Keep only tool/module recents — discard stale static-route entries */
function sanitizeRecents(items: RecentItem[]): RecentItem[] {
  return items.filter((r) => {
    const segs = r.href.split("/").filter(Boolean);
    return segs[0] === "tools" && !!segs[1];
  });
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      collapsed: false,
      pinned: true,
      mobileOpen: false,

      favorites: ["whatsapp", "email"],
      recents: [],
      expandedMenus: {},

      searchOpen: false,

      moduleNavCollapsed: false,
      moduleNavPinned: true,

      toggleCollapsed: () =>
        set((s) => ({ collapsed: !s.collapsed })),
      setCollapsed: (collapsed) => set({ collapsed }),
      togglePinned: () => set((s) => ({ pinned: !s.pinned })),
      setMobileOpen: (mobileOpen) => set({ mobileOpen }),
      toggleMobileOpen: () =>
        set((s) => ({ mobileOpen: !s.mobileOpen })),

      toggleFavorite: (slug) =>
        set((s) => ({
          favorites: s.favorites.includes(slug)
            ? s.favorites.filter((f) => f !== slug)
            : [...s.favorites, slug],
        })),
      isFavorite: (slug) => get().favorites.includes(slug),

      addRecent: (item) => {
        // Only allow tool/module pages in recents
        const segs = item.href.split("/").filter(Boolean);
        if (segs[0] !== "tools" || !segs[1]) return;

        set((s) => {
          const dedupKey = `tools/${segs[1]}`;
          const filtered = s.recents.filter((r) => {
            const rSegs = r.href.split("/").filter(Boolean);
            const rKey = rSegs[0] === "tools" && rSegs[1] ? `tools/${rSegs[1]}` : "";
            return rKey !== dedupKey;
          });
          const next = [
            { ...item, visitedAt: Date.now() },
            ...filtered,
          ].slice(0, MAX_RECENTS);
          return { recents: next };
        });
      },
      clearRecents: () => set({ recents: [] }),

      toggleMenu: (id) =>
        set((s) => ({
          expandedMenus: {
            ...s.expandedMenus,
            [id]: !s.expandedMenus[id],
          },
        })),
      setMenuOpen: (id, open) =>
        set((s) => ({
          expandedMenus: {
            ...s.expandedMenus,
            [id]: open,
          },
        })),

      setSearchOpen: (searchOpen) => set({ searchOpen }),

      toggleModuleNavCollapsed: () =>
        set((s) => ({ moduleNavCollapsed: !s.moduleNavCollapsed })),
      setModuleNavCollapsed: (moduleNavCollapsed) =>
        set({ moduleNavCollapsed }),
      toggleModuleNavPinned: () =>
        set((s) => ({ moduleNavPinned: !s.moduleNavPinned })),
    }),
    {
      name: "growthikos-sidebar",
      partialize: (state) => ({
        collapsed: state.collapsed,
        pinned: state.pinned,
        favorites: state.favorites,
        recents: state.recents,
        expandedMenus: state.expandedMenus,
        moduleNavCollapsed: state.moduleNavCollapsed,
        moduleNavPinned: state.moduleNavPinned,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const clean = sanitizeRecents(state.recents);
          if (clean.length !== state.recents.length) {
            // Use setState so Zustand detects the change and re-persists
            useSidebarStore.setState({ recents: clean });
          }
        }
      },
    },
  ),
);
