/** Growthik staff area. Every call is checked on the server. */
import { apiFetch } from "./api";

export type Page<T> = { total: number; items: T[] };
export type AdminUser = {
  id: number; name: string | null; email: string | null; phone: string | null; status: string;
  is_superuser: boolean; email_verified: boolean; last_login: string | null; created_at: string;
};
export type AdminOrganization = {
  id: number; name: string; status: string; people: number; plan: string; seats: number; created_at: string;
};
export type Staff = { user_id: number; email: string | null; name: string | null; is_superuser: boolean; permissions: string[] };
export type AdminOverview = {
  users: number; suspended_users: number; organizations: number; signed_in_now: number;
  plans: { name: string; organizations: number }[];
};
export type EmailStatus = {
  configured: boolean; sender: string; admins: string[];
  deliveries: { id: number; kind: string; recipient: string; status: string; reason: string | null; created_at: string }[];
};

const base = "/api/v1/admin";
const query = (q: string, offset: number) => `?${new URLSearchParams({ q, offset: String(offset), limit: "25" })}`;
const send = (method: string, body?: unknown): RequestInit => ({ method, body: body ? JSON.stringify(body) : undefined });

export const adminService = {
  me: () => apiFetch<{ is_superuser: boolean; permissions: string[] }>(`${base}/me`),
  overview: () => apiFetch<AdminOverview>(`${base}/overview`),
  users: (q: string, offset: number) => apiFetch<Page<AdminUser>>(`${base}/users${query(q, offset)}`),
  setUserStatus: (id: number, status: string) => apiFetch(`${base}/users/${id}/status`, send("PATCH", { status })),
  organizations: (q: string, offset: number) => apiFetch<Page<AdminOrganization>>(`${base}/organizations${query(q, offset)}`),
  setOrganizationStatus: (id: number, status: string) => apiFetch(`${base}/organizations/${id}/status`, send("PATCH", { status })),
  email: () => apiFetch<EmailStatus>(`${base}/email`),
  testEmail: () => apiFetch(`${base}/email/test`, send("POST")),
  staff: () => apiFetch<Staff[]>(`${base}/staff`),
  staffPermissions: () => apiFetch<{ slug: string; description: string }[]>(`${base}/staff/permissions`),
  saveStaff: (email: string, permissions: string[]) => apiFetch<Staff>(`${base}/staff`, send("PUT", { email, permissions })),
  removeStaff: (id: number) => apiFetch(`${base}/staff/${id}`, send("DELETE")),
};
