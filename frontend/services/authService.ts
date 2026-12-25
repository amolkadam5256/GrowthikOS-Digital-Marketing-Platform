/**
 * Phase 5 – Complete Authentication & Identity Service
 *
 * Covers: login (email/phone/username), registration, social auth,
 * MFA, magic link, password management, profile, org, workspace,
 * team, roles, sessions, security, audit logs, preferences.
 */

import { apiFetch, getApiBaseUrl } from "./api";

// ── Types ───────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  email: string | null;
  phone?: string | null;
  username?: string | null;
  name: string | null;
  avatar_url?: string | null;
  job_title?: string | null;
  department?: string | null;
  bio?: string | null;
  birth_year?: number | null;
  has_password?: boolean;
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
}

/** Seats and rights of the signed-in person in one organization. */
export interface OrganizationAccess {
  role: string;
  permissions: string[];
  seats: { plan: string; used: number; invited: number; limit: number; devices_per_person: number };
}

export interface BuiltInRole {
  slug: string;
  name: string;
  description: string;
  permissions: string[];
  can_assign: boolean;
}

export interface ProfileCompletion {
  percent: number;
  missing: string[];
  reward: number;
  reward_received: boolean;
  can_claim: boolean;
  note: string | null;
  credits: number;
}

export type SocialProvider = { slug: string; name: string };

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
  industry?: string | null;
  website?: string | null;
  team_size?: string | null;
  account_handlers?: number | null;
  marketing_budget?: string | null;
  annual_revenue?: string | null;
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
  /** ip: a guess from the internet address. browser: shared by the person. */
  location_source?: "ip" | "browser" | null;
  accuracy_km?: number | null;
  is_new_device?: boolean;
  is_new_place?: boolean;
  last_activity_at: string;
  is_active: boolean;
  is_current?: boolean;
  created_at: string;
}

/** How one member of the organization signs in. */
export interface TeamLogin extends Pick<Session, "location" | "location_source" | "accuracy_km"> {
  user_id: number;
  name?: string | null;
  email?: string | null;
  role: string;
  active_sessions: number;
  devices_allowed: number;
  last_login?: string | null;
  last_active?: string | null;
  device?: string | null;
  new_device: boolean;
  new_place: boolean;
  wrong_tries: number;
  two_step: boolean;
  can_sign_out: boolean;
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

// ── Auth API ────────────────────────────────────────────────────────────────
/** Sign in with an email address or a mobile number. */
export async function loginUser(
  identifier: string, password: string, opts: { rememberMe?: boolean; signOutOthers?: boolean; code?: string } = {},
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/api/v1/auth/login/json", {
    method: "POST",
    body: JSON.stringify({
      identifier, password, remember_me: opts.rememberMe ?? false, sign_out_others: opts.signOutOthers ?? false,
      code: opts.code ?? "",
    }),
  });
}

export async function signupUser(data: {
  email?: string; phone?: string; password: string; name: string; account_type?: string; org_name?: string;
}): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/signup", { method: "POST", body: JSON.stringify(data) });
}

const PRIVATE_KEYS = ["growthikos-auth", "growthikos-org", "growthikos-onboarding", "user"];

/** Forget everything about the person on this device. */
export function clearLocalAccount() {
  PRIVATE_KEYS.forEach((key) => localStorage.removeItem(key));
}

/** End the login and start from a clean page, so nothing of this account stays in memory. */
export async function logoutUser(): Promise<void> {
  await apiFetch("/api/v1/auth/logout", { method: "POST" }).catch(() => {});
  clearLocalAccount();
  window.location.replace("/login");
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
export async function getMFAStatus(): Promise<MFAStatus> {
  return apiFetch<MFAStatus>("/api/v1/auth/mfa/status");
}

const post = <T>(path: string, body: object) => apiFetch<T>(path, { method: "POST", body: JSON.stringify(body) });

export const startTwoStep = (password: string) =>
  post<{ secret: string; uri: string }>("/api/v1/auth/mfa/setup", { password });
/** Turns it on. The recovery codes are only ever shown in this answer. */
export const confirmTwoStep = (code: string) => post<{ codes: string[] }>("/api/v1/auth/mfa/confirm", { code });
export const renewRecoveryCodes = (code: string) => post<{ codes: string[] }>("/api/v1/auth/mfa/recovery-codes", { code });
export const turnOffTwoStep = (code: string) => post<{ message: string }>("/api/v1/auth/mfa/disable", { code });

// ── Social Auth ─────────────────────────────────────────────────────────────
export async function getSocialAccounts(): Promise<SocialAccount[]> {
  return apiFetch<SocialAccount[]>("/api/v1/auth/social/accounts");
}

/** Only the providers that are set up on the server. */
export async function getSocialProviders(): Promise<SocialProvider[]> {
  return apiFetch<SocialProvider[]>("/api/v1/auth/social/providers");
}

export const socialLoginUrl = (provider: string) =>
  new URL(`/api/v1/auth/social/${provider}/start`, getApiBaseUrl()).toString();

/** Connect a provider to the signed-in account. Leaves the page. */
export async function linkSocialAccount(provider: string): Promise<void> {
  const { url } = await apiFetch<{ url: string }>(`/api/v1/auth/social/${provider}/link`, { method: "POST" });
  window.location.assign(url);
}

/** Finish a social login with the sign-in code, or after agreeing to sign out the other devices. */
export async function continueSocialLogin(opts: { signOutOthers: boolean; code: string }): Promise<LoginResponse> {
  return post("/api/v1/auth/social/continue", { sign_out_others: opts.signOutOthers, code: opts.code });
}

export async function unlinkSocialAccount(provider: string): Promise<void> {
  await apiFetch(`/api/v1/auth/social/${provider}`, { method: "DELETE" });
}

// ── Email Verification ──────────────────────────────────────────────────────
export async function verifyEmail(token: string, password?: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/verify-email", {
    method: "POST", body: JSON.stringify({ token, password }),
  });
}

export async function resendVerification(email: string): Promise<{ message: string }> {
  return apiFetch("/api/v1/auth/verify-email/resend", {
    method: "POST", body: JSON.stringify({ email }),
  });
}

// ── Profile ─────────────────────────────────────────────────────────────────
export async function getCurrentUser(): Promise<User> {
  return apiFetch<User>("/api/v1/profile/me");
}

export const avatarUrl = (user?: Pick<User, "avatar_url"> | null) =>
  user?.avatar_url ? new URL(user.avatar_url, getApiBaseUrl()).toString() : undefined;

/** Send a photo as a small square, so any camera picture works and hidden photo data is dropped. */
export async function uploadAvatar(file: File): Promise<User> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 320;
  canvas.getContext("2d")!.drawImage(
    image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 320, 320,
  );
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new Error("This photo could not be read.");
  return apiFetch<User>("/api/v1/profile/me/avatar", {
    method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg" },
  });
}

export async function getProfileCompletion(): Promise<ProfileCompletion> {
  return apiFetch<ProfileCompletion>("/api/v1/profile/me/completion");
}

export async function claimProfileReward(): Promise<ProfileCompletion> {
  return apiFetch<ProfileCompletion>("/api/v1/profile/me/completion/claim", { method: "POST" });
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

export async function getOrganizationAccess(orgId: number): Promise<OrganizationAccess> {
  return apiFetch<OrganizationAccess>(`/api/v1/organizations/${orgId}/access`);
}

// ── Team Members ────────────────────────────────────────────────────────────
export async function getOrgMembers(orgId: number): Promise<OrganizationMember[]> {
  return apiFetch<OrganizationMember[]>(`/api/v1/organizations/${orgId}/members`);
}

export async function changeMemberRole(orgId: number, userId: number, role: string): Promise<OrganizationMember> {
  return apiFetch<OrganizationMember>(`/api/v1/organizations/${orgId}/members/${userId}`, {
    method: "PATCH", body: JSON.stringify({ role }),
  });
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

export async function cancelInvitation(orgId: number, invitationId: number): Promise<void> {
  await apiFetch(`/api/v1/organizations/${orgId}/invitations/${invitationId}`, { method: "DELETE" });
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

export async function getBuiltInRoles(): Promise<BuiltInRole[]> {
  return apiFetch<BuiltInRole[]>("/api/v1/roles/built-in");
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

export async function revokeOtherSessions(): Promise<void> {
  await apiFetch("/api/v1/security/sessions/revoke-others", { method: "POST" });
}

/** The latest logins, also the ones that ended. */
export async function getLogins(): Promise<Session[]> {
  return apiFetch<Session[]>("/api/v1/security/logins");
}

/** The server keeps the nearest town and forgets the position. */
export const sharePlace = (position: GeolocationCoordinates) =>
  post<Session>("/api/v1/security/location", {
    latitude: position.latitude, longitude: position.longitude, accuracy: position.accuracy,
  });

export async function forgetPlace(): Promise<void> {
  await apiFetch("/api/v1/security/location", { method: "DELETE" });
}

export const reportNotMe = (token: string) => post<{ message: string }>("/api/v1/security/not-me", { token });

export async function getTeamLogins(orgId: number): Promise<TeamLogin[]> {
  return apiFetch<TeamLogin[]>(`/api/v1/security/team-sessions?org_id=${orgId}`);
}

export async function signOutMember(orgId: number, userId: number): Promise<void> {
  await apiFetch(`/api/v1/security/team/${userId}/sign-out?org_id=${orgId}`, { method: "POST" });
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

