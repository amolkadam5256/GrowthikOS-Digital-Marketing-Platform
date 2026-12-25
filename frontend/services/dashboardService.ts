import { apiFetch } from "./api";

export interface Activity {
  id: number;
  action: string;
  description: string;
  created_at?: string | null;
}

export interface Task {
  id: number;
  title: string;
  due_date?: string | null;
  is_completed: boolean;
}

export const dashboardService = {
  listActivities: () => apiFetch<Activity[]>("/api/v1/dashboard/activities?limit=6"),
  listTasks: () => apiFetch<Task[]>("/api/v1/dashboard/tasks"),
  createTask: (title: string, dueDate?: string) =>
    apiFetch<Task>("/api/v1/dashboard/tasks", {
      method: "POST",
      body: JSON.stringify({ title, due_date: dueDate || null }),
    }),
  deleteTask: (id: number) => apiFetch<void>(`/api/v1/dashboard/tasks/${id}`, { method: "DELETE" }),
  completeTask: (id: number) =>
    apiFetch<Task>(`/api/v1/dashboard/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_completed: true }),
    }),
};
