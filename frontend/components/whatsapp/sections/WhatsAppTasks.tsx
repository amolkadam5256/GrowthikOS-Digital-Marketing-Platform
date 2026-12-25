"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { dashboardService, type Task } from "@/services/dashboardService";

const day = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function WhatsAppTasks() {
  return (
    <ResourceScreen<Task>
      title="Tasks"
      description="Your own list of calls and follow-ups. Only you see it."
      noun="task"
      load={dashboardService.listTasks}
      create={(values) => dashboardService.createTask(values.title, values.due)}
      action={{ label: () => "Done", run: (t) => dashboardService.completeTask(t.id) }}
      remove={dashboardService.deleteTask}
      searchText={(t) => t.title}
      fields={[
        { name: "title", label: "What to do", required: true, placeholder: "Call back about the price" },
        { name: "due", label: "Due date", type: "date" },
      ]}
      columns={[
        { label: "Task", own: true, render: (t) => t.title },
        { label: "Due date", render: (t) => (t.due_date ? day(t.due_date) : null) },
      ]}
    />
  );
}
