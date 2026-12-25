import { apiFetch } from "./api";

export type ContactGroup = { id: number; name: string; contacts: number };
export type QuickReply = { id: number; shortcut: string; message: string };
export type KeywordReply = { id: number; keyword: string; match: string; reply: string; active: boolean };
export type Deal = { id: number; title: string; contact_id: number | null; stage: string; value: number };
export type ImportResult = { added: number; already_there: number; wrong: number; wrong_rows: number[] };
export type SetupStep = "company" | "team" | "contacts" | "groups" | "quick_replies" | "templates" | "keywords" | "deals" | "number";

const call = <T>(path: string, method = "GET", data?: object) =>
  apiFetch<T>(`/api/v1/crm/${path}`, { method, body: data && JSON.stringify(data) });

export const crmService = {
  setup: () => call<Record<SetupStep, boolean>>("setup"),
  importContacts: (csv: string, group: string) => call<ImportResult>("contacts/import", "POST", { csv, group, consent: true }),
  exportContacts: () => call<{ csv: string }>("contacts/export", "POST"),

  listGroups: () => call<ContactGroup[]>("groups"),
  addGroup: (data: object) => call<ContactGroup>("groups", "POST", data),
  deleteGroup: (id: number) => call<void>(`groups/${id}`, "DELETE"),
  groupContacts: (id: number) => call<number[]>(`groups/${id}/contacts`),
  changeGroup: (id: number, add: number[], remove: number[]) => call<void>(`groups/${id}/contacts`, "POST", { add, remove }),

  listQuickReplies: () => call<QuickReply[]>("quick-replies"),
  addQuickReply: (data: object) => call<QuickReply>("quick-replies", "POST", data),
  changeQuickReply: (id: number, data: object) => call<QuickReply>(`quick-replies/${id}`, "PUT", data),
  deleteQuickReply: (id: number) => call<void>(`quick-replies/${id}`, "DELETE"),

  listKeywords: () => call<KeywordReply[]>("keywords"),
  addKeyword: (data: object) => call<KeywordReply>("keywords", "POST", data),
  changeKeyword: (id: number, data: object) => call<KeywordReply>(`keywords/${id}`, "PUT", data),
  deleteKeyword: (id: number) => call<void>(`keywords/${id}`, "DELETE"),
  tryKeyword: (text: string) => call<{ answer: KeywordReply | null }>("keywords/try", "POST", { text }),

  listDeals: () => call<Deal[]>("deals"),
  addDeal: (data: object) => call<Deal>("deals", "POST", data),
  moveDeal: (id: number, stage: string) => call<Deal>(`deals/${id}`, "PATCH", { stage }),
  deleteDeal: (id: number) => call<void>(`deals/${id}`, "DELETE"),
};
