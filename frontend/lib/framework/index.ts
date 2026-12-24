// ── Enterprise Module Framework – Barrel Export ─────────────────────────────
// Single import point for the entire framework.

// Core types
export type {
  PlanTier,
  ModulePermission,
  ModuleStatus,
  ModuleHealthStatus,
  ModuleCategory,
  ModuleNavItem,
  ModuleWidget,
  ModuleWidgetSize,
  ModuleWidgetHeight,
  ModuleQuickAction,
  ModuleSearchKeyword,
  ModuleTheme,
  ModuleDependency,
  ModuleApiConfig,
  ModuleApiEndpoint,
  ModuleManifest,
  ModuleRegistration,
  ModulePageProps,
  ModuleContext,
  BreadcrumbItem,
  ActivityAction,
  ActivityEntry,
  ModuleNotificationPriority,
  ModuleNotification,
  FileEntry,
  FileFolder,
  FileFormat,
  ImportResult,
  ImportError,
  ExportOptions,
  SortDirection,
  ColumnDef,
  TableState,
  FieldType,
  FieldOption,
  FieldValidation,
  FieldDef,
  FormSection,
  SearchFilter,
  SavedSearch,
  SearchSuggestion,
  AnalyticsMetric,
  AnalyticsChart,
  AnalyticsReport,
  SettingGroup,
  ModuleSettings,
} from "./types";

export { planMeetsTier } from "./types";

// Registry
export {
  registerModule,
  unregisterModule,
  hotRegisterModule,
  getModule,
  getAllModules,
  getModulesByStatus,
  getModulesByCategory,
  getAvailableModules,
  getLockedModules,
  getModulesByPermission,
  getGroupedByCategory,
  checkDependencies,
  getDependents,
  buildModuleContext,
  searchModules,
  MODULE_CATEGORY_META,
  getModuleVersion,
  isModuleOutdated,
  enableModule,
  disableModule,
  getRegistryStats,
} from "./registry";

// API Client
export {
  ModuleApiClient,
  ModuleApiError,
  getCachedData,
  setCachedData,
  invalidateCache,
  getModuleApiClient,
} from "./api-client";

export type {
  PaginatedResponse,
  ImportResultResponse,
  FileUploadResponse,
  ApiRequestInit,
} from "./api-client";

// Module Store
export {
  createModuleStore,
  useModuleStore,
  destroyModuleStore,
  getAllModuleStores,
} from "./module-store";

export type { ModuleStoreState, ViewMode } from "./module-store";

// Hooks
export {
  useModule,
  useModuleData,
  useModuleCRUD,
  useModuleSearch,
  useModuleNotifications,
  useModuleActivity,
  useModuleFiles,
  useModulePermissions,
  useBreadcrumbs,
  useModuleAnalytics,
  useAutoSave,
} from "./hooks";
