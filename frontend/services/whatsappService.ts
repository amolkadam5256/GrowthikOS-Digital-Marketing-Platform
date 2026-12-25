import { apiFetch } from "./api";

export interface WhatsAppContact {
  id: number;
  org_id: number;
  phone: string | null;
  name?: string | null;
  tags?: string | null;
  opt_in: boolean;
  created_at: string;
}

export interface WhatsAppTemplate {
  id: number;
  org_id: number;
  name: string;
  category: string;
  language: string;
  body: string;
  status: string;
  /** Why Meta rejected it. */
  reason: string | null;
  variables: string[];
  /** Why it cannot be sent, or null. */
  problem: string | null;
  created_at: string;
}

export type WhatsAppAccount = {
  phone: string;
  name: string | null;
  status: "CONNECTED" | "PIN_NEEDED" | "ERROR";
  problem: string | null;
  quality: string | null;
  waba_id: string;
  phone_number_id: string;
  templates_synced_at: string | null;
  created_at: string;
};

export type Connection = {
  account: WhatsAppAccount | null;
  /** Growthik has set up its Meta app on this server. */
  ready: boolean;
  may_connect: boolean;
  one_click: { app_id: string; config_id: string; version: string } | null;
  messages_left: number;
};

export type Chat = {
  id: number;
  contact_id: number;
  name: string | null;
  phone: string | null;
  status: string;
  unread_count: number;
  opt_in: boolean;
  last_message_at: string | null;
  /** Free text may be sent until this moment. */
  open_until: string | null;
  last: { body: string | null; type: string; mine: boolean } | null;
};

export type ChatMessage = {
  id: string;
  sender: "customer" | "team" | "bot" | "broadcast";
  type: string;
  body: string | null;
  status: string;
  problem: string | null;
  at: string;
};

export type BroadcastCheck = {
  people: number; left: number; problem: string | null; body: string; variables: string[]; category: string | null;
};

export interface WhatsAppBroadcast {
  id: number;
  org_id: number;
  template_id?: number | null;
  problem: string | null;
  name: string;
  status: string;
  scheduled_at?: string | null;
  sent_at?: string | null;
  total_recipients: number;
  sent_count: number;
  delivered_count: number;
  read_count: number;
  failed_count: number;
  created_at: string;
}

export interface WhatsAppStats {
  total_contacts: number;
  total_broadcasts: number;
  messages_sent: number;
  delivered_rate: number;
  read_rate: number;
  failed_count: number;
}

export type WhatsAppDashboard = {
  contacts: number; campaigns: number; open_chats: number; queue: number;
  whatsapp: { sent: number; delivered: number; read: number; replies: number; failed: number; today: number; month: number };
  email: { sent: number; opened: number; clicked: number; bounced: number; unsubscribed: number; today: number; month: number };
  days: { day: string; whatsapp: number; email: number; replies: number; failed: number }[];
  statuses: { status: string; count: number }[];
  latest: { id: number; name: string; status: string; sent: number }[];
  /** null: this person may not see the activity log. */
  activity: { id: number; name: string | null; action: string; description: string | null; created_at: string }[] | null;
};

const post = <T>(path: string, data: object) =>
  apiFetch<T>(`/api/v1/whatsapp/${path}`, { method: "POST", body: JSON.stringify(data) });

export const whatsappService = {
  getStats: () => apiFetch<WhatsAppStats>("/api/v1/whatsapp/stats"),
  dashboard: () => apiFetch<WhatsAppDashboard>("/api/v1/whatsapp/dashboard"),
  listContacts: (skip = 0, limit = 100) =>
    apiFetch<WhatsAppContact[]>(`/api/v1/whatsapp/contacts?skip=${skip}&limit=${limit}`),
  createContact: (data: object) => post<WhatsAppContact>("contacts", data),
  deleteContact: (id: number) => apiFetch<void>(`/api/v1/whatsapp/contacts/${id}`, { method: "DELETE" }),
  createTemplate: (data: object) => post<WhatsAppTemplate>("templates", data),
  createBroadcast: (data: object) => post<WhatsAppBroadcast>("broadcasts", data),
  sendTemplateToMeta: (id: number) => post<WhatsAppTemplate>(`templates/${id}/submit`, {}),
  syncTemplates: () => post<{ templates: number }>("templates/sync", {}),
  deleteTemplate: (id: number) => apiFetch<void>(`/api/v1/whatsapp/templates/${id}`, { method: "DELETE" }),
  noteConsent: (id: number) => post<WhatsAppContact>(`contacts/${id}/agree`, {}),

  account: () => apiFetch<Connection>("/api/v1/whatsapp/account"),
  connect: (data: { waba_id: string; phone_number_id: string; code?: string; token?: string }) => post<WhatsAppAccount>("account", data),
  register: (pin: string) => post<WhatsAppAccount>("account/register", { pin }),
  refreshAccount: () => post<WhatsAppAccount>("account/refresh", {}),
  disconnect: () => apiFetch<void>("/api/v1/whatsapp/account", { method: "DELETE" }),

  checkBroadcast: (id: number) => apiFetch<BroadcastCheck>(`/api/v1/whatsapp/broadcasts/${id}/check`),
  sendBroadcast: (id: number, data: { values: string[]; no_name: string | null; at: string | null }) => post<WhatsAppBroadcast>(`broadcasts/${id}/send`, data),
  stopBroadcast: (id: number) => post<WhatsAppBroadcast>(`broadcasts/${id}/stop`, {}),
  resumeBroadcast: (id: number) => post<WhatsAppBroadcast>(`broadcasts/${id}/resume`, {}),

  listChats: (search: string, only: string) =>
    apiFetch<Chat[]>(`/api/v1/whatsapp/conversations?limit=100&q=${encodeURIComponent(search)}${only && `&only=${only}`}`),
  getChat: (id: number) => apiFetch<Chat>(`/api/v1/whatsapp/conversations/${id}`),
  openChat: (contactId: number) => post<Chat>("conversations", { contact_id: contactId }),
  changeChat: (id: number, data: { status?: string; unread_count?: 0 }) =>
    apiFetch<Chat>(`/api/v1/whatsapp/conversations/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  listMessages: (id: number) => apiFetch<ChatMessage[]>(`/api/v1/whatsapp/conversations/${id}/messages`),
  sendMessage: (id: number, data: { key: string; body?: string; template_id?: number; values?: string[]; no_name?: string | null }) =>
    post<{ id: string; status: string }>(`conversations/${id}/messages`, data),

  listTemplates: () => apiFetch<WhatsAppTemplate[]>("/api/v1/whatsapp/templates"),
  listBroadcasts: (skip = 0, limit = 50) =>
    apiFetch<WhatsAppBroadcast[]>(`/api/v1/whatsapp/broadcasts?skip=${skip}&limit=${limit}`),
};
