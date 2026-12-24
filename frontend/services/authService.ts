/**
 * Phase 5 – Complete Authentication & Identity Service
 *
 * Covers: login (email/phone/username), registration, social auth,
 * MFA, magic link, password management, profile, org, workspace,
 * team, roles, sessions, security, audit logs, preferences.
 */

import { apiFetch, errorMessage } from "./api";

// ── Types ───────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  phone?: string | null;
  username?: string | null;
  name: string | null;
  avatar_url?: string | null;
  job_title?: string | null;
  department?: string | null;
  bio?: string | null;
  is_active: boolean;
  is_superuser?: boolean;
  account_type: string;
  status: string;
  email_verified: boolean;
  phone_verified: boolean;
  mfa_enabled: boolean;
  language: string;
  timezone: string;
  last_login?: string | null;
  created_at: string;
}

export interface LoginResponse {
  user: User;
  requires_mfa?: boolean;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
  requires_mfa: boolean;
}

export interface Organization {
  id: number;
  name: string;
  slug?: string | null;
  plan: string;
  status: string;
  logo_url?: string | null;
  domain?: string | null;
  locale: string;
  timezone: string;
  billing_email?: string | null;
  max_members: number;
  is_personal: boolean;
  created_at: string;
}

export interface OrganizationMember {
  id: number;
  org_id: number;
  user_id: number;
  role: string;
  status: string;
  job_title?: string | null;
  department?: string | null;
  joined_at: string;
  user?: User | null;
}

export interface Workspace {
  id: number;
  org_id: number;
  name: string;
  slug?: string | null;
  description?: string | null;
  logo_url?: string | null;
  status: string;
  is_default: boolean;
  template?: string | null;
  created_at: string;
}

export interface Invitation {
  email_sent?: boolean;
  id: number;
  org_id: number;
  email: string;
  role: string;
  status: string;
  message?: string | null;
  expires_at: string;
  created_at: string;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  org_id?: number | null;
  is_system: boolean;
  permissions: Permission[];
  created_at: string;
}

export interface Permission {
  id: number;
  name: string;
  slug: string;
  resource: string;
  action: string;
  description?: string | null;
}

export interface UserRole {
  id: number;
  user_id: number;
  role_id: number;
  org_id?: number | null;
  role?: Role | null;
  granted_at: string;
}

export interface Session {
  id: number;
  device_type?: string | null;
  browser?: string | null;
  os?: string | null;
  ip_address?: string | null;
  location?: string | null;
  last_activity_at: string;
  is_active: boolean;
  created_at: string;
}

export interface SecurityEvent {
  id: number;
  event_type: string;
  severity: string;
  description?: string | null;
  ip_address?: string | null;
  resolved: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id?: number | null;
  org_id?: number | null;
  action: string;
  resource_type?: string | null;
  resource_id?: number | null;
  description?: string | null;
  ip_address?: string | null;
  created_at: string;
}

export interface Preferences {
  theme: string;
  language: string;
  timezone: string;
  sidebar_collapsed: boolean;
  dashboard_layout?: Record<string, unknown> | null;
  favorite_modules?: string[] | null;
  notification_preferences?: Record<string, unknown> | null;
  accessibility?: Record<string, unknown> | null;
  keyboard_shortcuts: boolean;
}

export interface MFAStatus {
  enabled: boolean;
  method?: string | null;
  recovery_codes_remaining: number;
}

export interface SecurityDashboard {
  login_history: SecurityEvent[];
  active_sessions: Session[];
  failed_attempts: number;
  mfa_status: MFAStatus;
  password_status: string;
  security_alerts: SecurityEvent[];
}

export interface SocialAccount {
  id: number;
  provider: string;
  email?: string | null;
  linked_at: string;
}

export interface PasswordStrength {
  score: number;
  label: string;
  suggestions: string[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
}

const ENABLE_DEMO_AUTH =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true" ||
  process.env.NODE_ENV !== "production";

function createDemoUser(email: string, name?: string): User {
  return {
    id: 1,
    email: email || "demo@growthikos.local",
    name: name || "Demo User",
    is_active: true,
    account_type: "personal",
    status: "active",
    email_verified: true,
    phone_verified: false,
    mfa_enabled: false,
    language: "en",
    timezone: "UTC",
    created_at: new Date().toISOString(),
  };
}

// ── Auth API ────────────────────────────────────────────────────────────────
export async function loginUser(email: string, password: string): Promise<LoginResponse> {
  const params = new URLSearchParams({ username: email, password });
  
  try {
    const response = await fetch(
      new URL("/api/v1/auth/login", getBaseUrl()).toString(),
      { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, credentials: "include", body: params },
    );
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(errorMessage(err, "Login failed"));
    }
    return response.json();
  } catch (error) {
    // If backend is unreachable and demo mode is enabled, return demo user
    if (error instanceof TypeError && ENABLE_DEMO_AUTH) {
      console.warn("[Demo Mode] Backend unreachable, using demo authentication");
      return { user: createDemoUser(email) };
    }
    throw error;
  }
}

export async function loginUserJSON(email: string, password: string, rememberMe = false): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/api/v1/auth/login/json", {
    method: "POST",
    body: JSON.stringify({ email, password, remember_me: rememberMe, login_type: "password" }),
  });
}

export async function signupUser(
  email: string, password: string, name: string,
  opts?: { phone?: string; account_type?: string; org_name?: string },
): Promise<{ message: string }> {
  try {
    const response = await fetch(
      new URL("/api/v1/auth/signup", getBaseUrl()).toString(),
      {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, name, ...opts }),
      },
    );
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(errorMessage(err, "Signup failed"));
    }
    return response.json();
  } catch (error) {
    // If backend is unreachable and demo mode is enabled, return demo user
    if (error instanceof TypeError && ENABLE_DEMO_AUTH) {
      console.warn("[Demo Mode] Backend unreachable, using demo authentication");
      return { message: "Demo mode: no account was created because the server is not running." };
    }
    throw error;
  }
}

export async function refreshToken(refresh_token: string): Promise<{ access_token: string; refresh_token: string }> {
  return apiFetch("/api/v1/auth/refresh", {
    method: "POST", body: JSON.stringify({ refresh_token }),
  });
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch(new URL("/api/v1/auth/logout", getBaseUrl()).toString(), {
      method: "POST", credentials: "include",
    });
  } catch { /* ignore */ }
  localStorage.removeItem("user");
}

export async function logoutAllDevices(): Promise<void> {
  await apiFetch("/api/v1/auth/logout-all", { method: "POST" });
}

// ── Password ────────────────────────────────────────────────────────────────
export async function forgotPassword(email: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/forgot-password", {
    method: "POST", body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/reset-password", {
    method: "POST", body: JSON.stringify({ token, new_password: newPassword }),
  });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/change-password", {
    method: "POST", body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

export async function checkPasswordStrength(password: string): Promise<PasswordStrength> {
  return apiFetch<PasswordStrength>("/api/v1/auth/password-strength", {
    method: "POST", body: JSON.stringify({ password }),
  });
}

// ── MFA ─────────────────────────────────────────────────────────────────────
export async function setupMFA(): Promise<{ secret: string; qr_uri: string; method: string }> {
  return apiFetch("/api/v1/auth/mfa/setup", { method: "POST" });
}

export async function verifyMFA(code: string): Promise<{ message: string; verified: boolean }> {
  return apiFetch("/api/v1/auth/mfa/verify", {
    method: "POST", body: JSON.stringify({ code }),
  });
}

export async function getMFAStatus(): Promise<MFAStatus> {
  return apiFetch<MFAStatus>("/api/v1/auth/mfa/status");
}

export async function disableMFA(): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/mfa/disable", { method: "POST" });
}

export async function generateRecoveryCodes(): Promise<{ codes: string[] }> {
  return apiFetch("/api/v1/auth/mfa/recovery-codes", { method: "POST" });
}

// ── Social Auth ─────────────────────────────────────────────────────────────
export async function getSocialAccounts(): Promise<SocialAccount[]> {
  return apiFetch<SocialAccount[]>("/api/v1/auth/social/accounts");
}

export async function linkSocialAccount(provider: string, accessToken: string, providerUserId: string, email?: string): Promise<SocialAccount> {
  return apiFetch<SocialAccount>("/api/v1/auth/social/link", {
    method: "POST", body: JSON.stringify({ provider, access_token: accessToken, provider_user_id: providerUserId, email }),
  });
}

export async function unlinkSocialAccount(provider: string): Promise<void> {
  await apiFetch(`/api/v1/auth/social/${provider}`, { method: "DELETE" });
}

// ── Email Verification ──────────────────────────────────────────────────────
export async function verifyEmail(token: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/verify-email", {
    method: "POST", body: JSON.stringify({ token }),
  });
}

export async function resendVerification(email: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/verify-email/resend", {
    method: "POST", body: JSON.stringify({ email }),
  });
}

// ── Magic Link ──────────────────────────────────────────────────────────────
export async function sendMagicLink(email: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/magic-link", {
    method: "POST", body: JSON.stringify({ email }),
  });
}

export async function verifyMagicLink(token: string): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/api/v1/auth/magic-link/verify", {
    method: "POST", body: JSON.stringify({ token }),
  });
}

// ── Profile ─────────────────────────────────────────────────────────────────
export async function getCurrentUser(): Promise<User> {
  try {
    return await apiFetch<User>("/api/v1/users/me");
  } catch (error) {
    // If backend is unreachable and demo mode is enabled, return demo user
    if (error instanceof TypeError && ENABLE_DEMO_AUTH) {
      const stored = typeof window !== "undefined" ? localStorage.getItem("user") : null;
      if (stored) {
        try { return JSON.parse(stored); } catch { /* ignore */ }
      }
      return createDemoUser("demo@growthikos.local");
    }
    throw error;
  }
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  return apiFetch<User>("/api/v1/profile/me", {
    method: "PATCH", body: JSON.stringify(data),
  });
}

export async function getPreferences(): Promise<Preferences> {
  return apiFetch<Preferences>("/api/v1/profile/me/preferences");
}

export async function updatePreferences(data: Partial<Preferences>): Promise<Preferences> {
  return apiFetch<Preferences>("/api/v1/profile/me/preferences", {
    method: "PATCH", body: JSON.stringify(data),
  });
}

// ── Organizations ───────────────────────────────────────────────────────────
export async function getUserOrganizations(): Promise<Organization[]> {
  return apiFetch<Organization[]>("/api/v1/organizations/me");
}

export async function createOrganization(data: { name: string; slug?: string; domain?: string; timezone?: string }): Promise<Organization> {
  return apiFetch<Organization>("/api/v1/organizations/", {
    method: "POST", body: JSON.stringify(data),
  });
}

export async function getOrganization(orgId: number): Promise<Organization> {
  return apiFetch<Organization>(`/api/v1/organizations/${orgId}`);
}

export async function updateOrganization(orgId: number, data: Partial<Organization>): Promise<Organization> {
  return apiFetch<Organization>(`/api/v1/organizations/${orgId}`, {
    method: "PATCH", body: JSON.stringify(data),
  });
}

export async function deleteOrganization(orgId: number): Promise<void> {
  await apiFetch(`/api/v1/organizations/${orgId}`, { method: "DELETE" });
}

// ── Team Members ────────────────────────────────────────────────────────────
export async function getOrgMembers(orgId: number): Promise<OrganizationMember[]> {
  return apiFetch<OrganizationMember[]>(`/api/v1/organizations/${orgId}/members`);
}

export async function removeMember(orgId: number, userId: number): Promise<void> {
  await apiFetch(`/api/v1/organizations/${orgId}/members/${userId}`, { method: "DELETE" });
}

export async function transferOwnership(orgId: number, newOwnerId: number): Promise<void> {
  await apiFetch(`/api/v1/organizations/${orgId}/transfer-ownership?new_owner_id=${newOwnerId}`, { method: "POST" });
}

// ── Invitations ─────────────────────────────────────────────────────────────
export async function createInvitation(orgId: number, email: string, role: string, message?: string): Promise<Invitation> {
  return apiFetch<Invitation>(`/api/v1/organizations/${orgId}/invitations`, {
    method: "POST", body: JSON.stringify({ email, role, message }),
  });
}

export async function bulkInvite(orgId: number, invitations: { email: string; role: string; message?: string }[]): Promise<Invitation[]> {
  return apiFetch<Invitation[]>(`/api/v1/organizations/${orgId}/invitations/bulk`, {
    method: "POST", body: JSON.stringify({ invitations }),
  });
}

export async function getOrgInvitations(orgId: number): Promise<Invitation[]> {
  return apiFetch<Invitation[]>(`/api/v1/organizations/${orgId}/invitations`);
}

export async function acceptInvitation(token: string): Promise<void> {
  await apiFetch("/api/v1/organizations/invitations/accept", {
    method: "POST", body: JSON.stringify({ token }),
  });
}

export async function getMyInvitations(): Promise<Invitation[]> {
  return apiFetch<Invitation[]>("/api/v1/organizations/my-invitations");
}

// ── Workspaces ──────────────────────────────────────────────────────────────
export async function getWorkspaces(orgId: number): Promise<Workspace[]> {
  return apiFetch<Workspace[]>(`/api/v1/organizations/${orgId}/workspaces`);
}

export async function createWorkspace(orgId: number, data: { name: string; description?: string; template?: string }): Promise<Workspace> {
  return apiFetch<Workspace>(`/api/v1/organizations/${orgId}/workspaces`, {
    method: "POST", body: JSON.stringify(data),
  });
}

export async function updateWorkspace(orgId: number, wsId: number, data: Partial<Workspace>): Promise<Workspace> {
  return apiFetch<Workspace>(`/api/v1/organizations/${orgId}/workspaces/${wsId}`, {
    method: "PATCH", body: JSON.stringify(data),
  });
}

// ── Roles & Permissions ─────────────────────────────────────────────────────
export async function getRoles(orgId?: number): Promise<Role[]> {
  const q = orgId ? `?org_id=${orgId}` : "";
  return apiFetch<Role[]>(`/api/v1/roles/${q}`);
}

export async function createRole(data: { name: string; slug: string; description?: string; permission_ids?: number[] }): Promise<Role> {
  return apiFetch<Role>("/api/v1/roles/", {
    method: "POST", body: JSON.stringify(data),
  });
}

export async function updateRole(roleId: number, data: { name?: string; description?: string; permission_ids?: number[] }): Promise<Role> {
  return apiFetch<Role>(`/api/v1/roles/${roleId}`, {
    method: "PATCH", body: JSON.stringify(data),
  });
}

export async function deleteRole(roleId: number): Promise<void> {
  await apiFetch(`/api/v1/roles/${roleId}`, { method: "DELETE" });
}

export async function getPermissions(): Promise<Permission[]> {
  return apiFetch<Permission[]>("/api/v1/roles/permissions");
}

export async function assignRole(userId: number, roleId: number, orgId?: number): Promise<UserRole> {
  return apiFetch<UserRole>("/api/v1/roles/assign", {
    method: "POST", body: JSON.stringify({ user_id: userId, role_id: roleId, org_id: orgId }),
  });
}

export async function getUserRoles(userId: number, orgId?: number): Promise<UserRole[]> {
  const q = orgId ? `?org_id=${orgId}` : "";
  return apiFetch<UserRole[]>(`/api/v1/roles/user/${userId}${q}`);
}

export async function removeRoleAssignment(assignmentId: number): Promise<void> {
  await apiFetch(`/api/v1/roles/assignments/${assignmentId}`, { method: "DELETE" });
}

// ── Security Center ─────────────────────────────────────────────────────────
export async function getSecurityDashboard(): Promise<SecurityDashboard> {
  return apiFetch<SecurityDashboard>("/api/v1/security/dashboard");
}

export async function getSecurityEvents(limit = 50): Promise<SecurityEvent[]> {
  return apiFetch<SecurityEvent[]>(`/api/v1/security/events?limit=${limit}`);
}

export async function resolveSecurityEvent(eventId: number): Promise<void> {
  await apiFetch(`/api/v1/security/events/${eventId}/resolve`, { method: "POST" });
}

// ── Sessions ────────────────────────────────────────────────────────────────
export async function getSessions(): Promise<Session[]> {
  return apiFetch<Session[]>("/api/v1/security/sessions");
}

export async function revokeSession(sessionId: number): Promise<void> {
  await apiFetch(`/api/v1/security/sessions/${sessionId}`, { method: "DELETE" });
}

export async function revokeOtherSessions(currentSessionId: number): Promise<void> {
  await apiFetch(`/api/v1/security/sessions/revoke-others?current_session_id=${currentSessionId}`, { method: "POST" });
}

// ── Audit Logs ──────────────────────────────────────────────────────────────
export async function getAuditLogs(opts?: { org_id?: number; action?: string; limit?: number; offset?: number }): Promise<AuditLog[]> {
  const params = new URLSearchParams();
  if (opts?.org_id) params.set("org_id", String(opts.org_id));
  if (opts?.action) params.set("action", opts.action);
  if (opts?.limit) params.set("limit", String(opts.limit));
  if (opts?.offset) params.set("offset", String(opts.offset));
  return apiFetch<AuditLog[]>(`/api/v1/security/audit-logs?${params}`);
}

