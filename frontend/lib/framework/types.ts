// ── Enterprise Module Framework – Core Types ────────────────────────────────
// Every module in GrowthikOS inherits from these types.

import type { LucideIcon } from "lucide-react";
import type { ComponentType, LazyExoticComponent } from "react";

// ── Plan & Subscription ─────────────────────────────────────────────────────
export type PlanTier = "free" | "starter" | "professional" | "business" | "enterprise";

export const PLAN_ORDER: PlanTier[] = ["free", "starter", "professional", "business", "enterprise"];

export function planMeetsTier(userPlan: PlanTier, required: PlanTier): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(required);
}

// ── Permissions ─────────────────────────────────────────────────────────────
export type ModulePermission =
  | "read"
  | "write"
  | "delete"
  | "admin"
  | "export"
  | "import"
  | "billing"
  | "manage_users"
  | "manage_roles"
  | "view_logs"
  | "manage_integrations";

// ── Module Status ───────────────────────────────────────────────────────────
export type ModuleStatus = "active" | "locked" | "setup" | "coming_soon" | "disabled" | "error";

export type ModuleHealthStatus = "healthy" | "degraded" | "down" | "unknown";

// ── Categories ──────────────────────────────────────────────────────────────
export type ModuleCategory =
  | "communication"
  | "marketing"
  | "sales"
  | "analytics"
  | "productivity"
  | "ai"
  | "content"
  | "finance";

// ── Navigation ──────────────────────────────────────────────────────────────
export type ModuleNavItem = {
  slug: string;
  label: string;
  icon: LucideIcon;
  description: string;
  badge?: string;
  children?: ModuleNavItem[];
  requirePermission?: ModulePermission;
};

// ── Widgets ─────────────────────────────────────────────────────────────────
export type ModuleWidgetSize = "sm" | "md" | "lg" | "full";
export type ModuleWidgetHeight = "sm" | "md" | "lg";

export type ModuleWidget = {
  id: string;
  title: string;
  component: string;
  width: ModuleWidgetSize;
  height: ModuleWidgetHeight;
  requirePermission?: ModulePermission;
};

// ── Quick Actions ───────────────────────────────────────────────────────────
export type ModuleQuickAction = {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: string;
  requirePermission?: ModulePermission;
};

// ── Search Keywords ─────────────────────────────────────────────────────────
export type ModuleSearchKeyword = {
  term: string;
  category: string;
  href: string;
};

// ── Module Theme ────────────────────────────────────────────────────────────
export type ModuleTheme = {
  accent: string;
  iconBg: string;
  iconText: string;
  gradientFrom?: string;
  gradientTo?: string;
};

// ── Dependencies ────────────────────────────────────────────────────────────
export type ModuleDependency = {
  moduleSlug: string;
  required: boolean;
  minVersion?: string;
};

// ── API Config ──────────────────────────────────────────────────────────────
export type ModuleApiConfig = {
  baseUrl: string;
  endpoints: ModuleApiEndpoint[];
  websocketUrl?: string;
};

export type ModuleApiEndpoint = {
  name: string;
  path: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  description?: string;
};

// ── Module Manifest ─────────────────────────────────────────────────────────
export type ModuleManifest = {
  // Identity
  slug: string;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  version: string;
  icon: LucideIcon;
  category: ModuleCategory;

  // Status & Access
  status: ModuleStatus;
  health: ModuleHealthStatus;
  requiredPlan: PlanTier;
  permissions: ModulePermission[];
  dependencies: ModuleDependency[];

  // Routing
  route: string;
  defaultRoute: string;
  settingsRoute?: string;

  // UI
  navigation: ModuleNavItem[];
  widgets: ModuleWidget[];
  quickActions: ModuleQuickAction[];
  searchKeywords: ModuleSearchKeyword[];
  theme: ModuleTheme;

  // API
  api: ModuleApiConfig;

  // Metadata
  owner: string;
  isBeta?: boolean;
  isExperimental?: boolean;
  documentationUrl?: string;
  changelogUrl?: string;
};

// ── Module Registration ─────────────────────────────────────────────────────
export type ModuleRegistration = Omit<ModuleManifest, "icon"> & {
  icon: LucideIcon;
  lazyComponent?: LazyExoticComponent<ComponentType<ModulePageProps>>;
};

// ── Module Page Props ───────────────────────────────────────────────────────
export type ModulePageProps = {
  params: Promise<{ moduleSlug: string; section?: string }>;
};

// ── Module Context ──────────────────────────────────────────────────────────
export type ModuleContext = {
  manifest: ModuleManifest;
  isActive: boolean;
  userPlan: PlanTier;
  userPermissions: ModulePermission[];
  settings: Record<string, unknown>;
};

// ── Breadcrumb ──────────────────────────────────────────────────────────────
export type BreadcrumbItem = {
  label: string;
  href?: string;
};

// ── Activity Log ────────────────────────────────────────────────────────────
export type ActivityAction =
  | "create"
  | "update"
  | "delete"
  | "import"
  | "export"
  | "assign"
  | "approve"
  | "comment"
  | "status_change"
  | "send"
  | "receive"
  | "archive"
  | "restore";

export type ActivityEntry = {
  id: string;
  moduleSlug: string;
  action: ActivityAction;
  resourceType: string;
  resourceId: string;
  resourceLabel: string;
  actorId: string;
  actorName: string;
  actorAvatar?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

// ── Notification ────────────────────────────────────────────────────────────
export type ModuleNotificationPriority = "low" | "normal" | "high" | "urgent";

export type ModuleNotification = {
  id: string;
  moduleSlug: string;
  type: "info" | "success" | "warning" | "error";
  priority: ModuleNotificationPriority;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  createdAt: string;
};

// ── File Management ─────────────────────────────────────────────────────────
export type FileEntry = {
  id: string;
  moduleSlug: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  folderId?: string;
  uploadedBy: string;
  uploadedAt: string;
  updatedAt: string;
  version: number;
  permissions: ModulePermission[];
  previewUrl?: string;
  downloadUrl?: string;
};

export type FileFolder = {
  id: string;
  moduleSlug: string;
  name: string;
  parentId?: string;
  createdAt: string;
};

// ── Import / Export ─────────────────────────────────────────────────────────
export type FileFormat = "csv" | "xlsx" | "pdf" | "json";

export type ImportResult = {
  total: number;
  success: number;
  failed: number;
  errors: ImportError[];
};

export type ImportError = {
  row: number;
  field: string;
  message: string;
};

export type ExportOptions = {
  format: FileFormat;
  columns?: string[];
  filters?: Record<string, unknown>;
  includeHeaders?: boolean;
};

// ── Table Framework ─────────────────────────────────────────────────────────
export type SortDirection = "asc" | "desc" | null;

export type ColumnDef<T = Record<string, unknown>> = {
  id: string;
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: "left" | "center" | "right";
  cell?: (value: unknown, row: T) => React.ReactNode;
  exportable?: boolean;
};

export type TableState = {
  page: number;
  pageSize: number;
  search: string;
  sortColumn: string | null;
  sortDirection: SortDirection;
  filters: Record<string, unknown>;
  selectedKeys: Set<string>;
  visibleColumns: Set<string>;
  viewMode: "table" | "grid" | "kanban" | "calendar";
};

// ── Form Framework ──────────────────────────────────────────────────────────
export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "url"
  | "password"
  | "select"
  | "multiselect"
  | "checkbox"
  | "radio"
  | "switch"
  | "date"
  | "datetime"
  | "file"
  | "image"
  | "richtext"
  | "tags"
  | "color"
  | "slider";

export type FieldOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type FieldValidation = {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  custom?: (value: unknown) => string | null;
};

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  defaultValue?: unknown;
  options?: FieldOption[];
  validation?: FieldValidation;
  visibleWhen?: (values: Record<string, unknown>) => boolean;
  group?: string;
};

export type FormSection = {
  id: string;
  title: string;
  description?: string;
  fields: FieldDef[];
};

// ── Search Framework ────────────────────────────────────────────────────────
export type SearchFilter = {
  id: string;
  label: string;
  type: "text" | "select" | "multiselect" | "date" | "daterange" | "number" | "boolean";
  options?: FieldOption[];
  defaultValue?: unknown;
};

export type SavedSearch = {
  id: string;
  label: string;
  query: string;
  filters: Record<string, unknown>;
  moduleSlug: string;
  createdAt: string;
};

export type SearchSuggestion = {
  text: string;
  category: string;
  href?: string;
};

// ── Analytics Framework ─────────────────────────────────────────────────────
export type AnalyticsMetric = {
  id: string;
  label: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  trend?: "up" | "down" | "flat";
  format?: "number" | "currency" | "percent" | "duration";
};

export type AnalyticsChart = {
  id: string;
  title: string;
  type: "line" | "bar" | "area" | "pie" | "donut";
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
};

export type AnalyticsReport = {
  id: string;
  title: string;
  description: string;
  metrics: AnalyticsMetric[];
  charts: AnalyticsChart[];
  generatedAt: string;
};

// ── Settings Framework ──────────────────────────────────────────────────────
export type SettingGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  description: string;
  fields: FieldDef[];
};

export type ModuleSettings = {
  groups: SettingGroup[];
  values: Record<string, unknown>;
};
