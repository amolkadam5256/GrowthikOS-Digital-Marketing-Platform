import { apiFetch } from "./api";

export interface EmailList {
  id: number;
  name: string;
  description?: string | null;
  created_at: string;
}

export interface EmailContact {
  id: number;
  email: string;
  name?: string | null;
  tags?: string | null;
  subscribed: boolean;
  list_id?: number | null;
  created_at: string;
}

export interface EmailTemplate {
  id: number;
  name: string;
  subject?: string | null;
  html_body?: string | null;
  preview_text?: string | null;
  created_at: string;
}

export interface EmailCampaign {
  id: number;
  name: string;
  subject: string;
  status: string;
  list_id?: number | null;
  template_id?: number | null;
  total_recipients: number;
  sent_count: number;
  opened_count: number;
  clicked_count: number;
  created_at: string;
}

export interface EmailStats {
  total_contacts: number;
  total_lists: number;
  total_campaigns: number;
  emails_sent: number;
  open_rate: number;
  click_rate: number;
  bounce_rate: number;
  unsubscribe_rate: number;
}

const post = <T>(path: string, data: object) =>
  apiFetch<T>(`/api/v1/email/${path}`, { method: "POST", body: JSON.stringify(data) });

export const emailService = {
  getStats: () => apiFetch<EmailStats>("/api/v1/email/stats"),
  listLists: () => apiFetch<EmailList[]>("/api/v1/email/lists"),
  createList: (data: object) => post<EmailList>("lists", data),
  listContacts: () => apiFetch<EmailContact[]>("/api/v1/email/contacts?limit=500"),
  createContact: (data: object) => post<EmailContact>("contacts", data),
  deleteContact: (id: number) => apiFetch<void>(`/api/v1/email/contacts/${id}`, { method: "DELETE" }),
  listTemplates: () => apiFetch<EmailTemplate[]>("/api/v1/email/templates"),
  createTemplate: (data: object) => post<EmailTemplate>("templates", data),
  listCampaigns: () => apiFetch<EmailCampaign[]>("/api/v1/email/campaigns"),
  createCampaign: (data: object) => post<EmailCampaign>("campaigns", data),
};
