import { apiFetch } from "./api";

export interface WhatsAppContact {
  id: number;
  org_id: number;
  phone: string;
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
  created_at: string;
}

export interface WhatsAppBroadcast {
  id: number;
  org_id: number;
  template_id?: number | null;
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

const post = <T>(path: string, data: object) =>
  apiFetch<T>(`/api/v1/whatsapp/${path}`, { method: "POST", body: JSON.stringify(data) });

export const whatsappService = {
  getStats: () => apiFetch<WhatsAppStats>("/api/v1/whatsapp/stats"),
  listContacts: (skip = 0, limit = 100) =>
    apiFetch<WhatsAppContact[]>(`/api/v1/whatsapp/contacts?skip=${skip}&limit=${limit}`),
  createContact: (data: object) => post<WhatsAppContact>("contacts", data),
  deleteContact: (id: number) => apiFetch<void>(`/api/v1/whatsapp/contacts/${id}`, { method: "DELETE" }),
  createTemplate: (data: object) => post<WhatsAppTemplate>("templates", data),
  createBroadcast: (data: object) => post<WhatsAppBroadcast>("broadcasts", data),
  listTemplates: () => apiFetch<WhatsAppTemplate[]>("/api/v1/whatsapp/templates"),
  listBroadcasts: (skip = 0, limit = 50) =>
    apiFetch<WhatsAppBroadcast[]>(`/api/v1/whatsapp/broadcasts?skip=${skip}&limit=${limit}`),
};
