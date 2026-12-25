"use client";

import { useId, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { EmptyState } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/useApi";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** Name of the empty choice of an optional list. */
  empty?: string;
};

type Props<T extends { id: number }> = {
  title: string;
  description: string;
  /** Singular name, e.g. "contact". */
  noun: string;
  /** `own`: text people wrote themselves; it is never translated. */
  columns: { label: string; own?: boolean; render: (row: T) => React.ReactNode }[];
  searchText: (row: T) => string;
  /** Must be defined outside the component. */
  load: () => Promise<T[]>;
  fields?: Field[];
  create?: (values: Record<string, string>) => Promise<unknown>;
  /** Lets people change a row in the same form. `values` gives the current text of every field. */
  edit?: { values: (row: T) => Record<string, string>; save: (row: T, values: Record<string, string>) => Promise<unknown> };
  /** One extra button on every row, such as "Done". */
  action?: { label: (row: T) => string; run: (row: T) => Promise<unknown> };
  /** Extra buttons on a row. `run` does the work, shows a problem above the list and reads the list again. */
  rowTools?: (row: T, run: (work: () => Promise<unknown>) => void, busy: boolean) => React.ReactNode;
  /** Read the list again after this many milliseconds. */
  every?: number;
  /** Extra buttons beside "Add". `reload` reads the list again. */
  tools?: (reload: () => void) => React.ReactNode;
  remove?: (id: number) => Promise<unknown>;
  onChange?: () => void;
  /** Use "h2" when the screen has another main heading. */
  heading?: "h1" | "h2";
};

const selectClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** A searchable list from the API with a form to add rows. */
export function ResourceScreen<T extends { id: number }>({
  title, description, noun, columns, searchText, load, fields = [], create, edit, action, rowTools, every, tools, remove, onChange, heading: Heading = "h1",
}: Props<T>) {
  const { data, error, loading, reload } = useApi(load, every);
  const formId = useId();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const rows = (data ?? []).filter((row) => searchText(row).toLowerCase().includes(query.toLowerCase()));

  const close = () => {
    setAdding(false);
    setEditing(null);
  };
  const current = editing && edit ? edit.values(editing) : null;

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true);
    setActionError(null);
    try {
      await action();
      close();
      reload();
      onChange?.();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((value, key) => {
      if (typeof value === "string" && value.trim()) values[key] = value.trim();
    });
    if (editing && edit) run(() => edit.save(editing, values));
    else if (create) run(() => create(values));
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading className={`${Heading === "h1" ? "heading-app" : "heading-card"} text-foreground`}>{title}</Heading>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tools?.(reload)}
          {create && (
            <Button size="sm" aria-expanded={adding} onClick={() => { setEditing(null); setAdding((open) => !open); }}>
              <Plus className="me-1 h-4 w-4" aria-hidden="true" /> {`Add ${noun}`}
            </Button>
          )}
        </div>
      </div>

      <ErrorNote>{actionError ?? error}</ErrorNote>

      {(adding || editing) && (
        <form key={editing?.id ?? "new"} onSubmit={handleSubmit} className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
          {fields.map((field) => {
            const id = `${formId}-${field.name}`;
            const shared = { id, name: field.name, required: field.required, placeholder: field.placeholder, defaultValue: current?.[field.name] };
            return (
              <div key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
                <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
                  {field.label}
                  {!field.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
                </label>
                {field.options ? (
                  <select id={id} name={field.name} required={field.required} defaultValue={current?.[field.name]} className={selectClass}>
                    {!field.required && <option value="">{field.empty ?? "None"}</option>}
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <Textarea {...shared} rows={5} />
                ) : (
                  <Input {...shared} type={field.type ?? "text"} step={field.type === "number" ? "any" : undefined} />
                )}
              </div>
            );
          })}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving..." : `Save ${noun}`}</Button>
            <Button type="button" size="sm" variant="outline" onClick={close}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              aria-label={`Search ${title.toLowerCase()}`}
              placeholder="Search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="ps-9"
            />
          </div>
        </div>
        {rows.length > 0 ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  {columns.map((column) => (
                    <th key={column.label} scope="col" className="px-4 py-3 text-start font-medium">{column.label}</th>
                  ))}
                  {(remove || edit || action || rowTools) && <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.id} className="text-foreground">
                    {columns.map((column) => (
                      <td key={column.label} translate={column.own ? "no" : undefined} className="max-w-xs truncate px-4 py-3">{column.render(row) ?? "-"}</td>
                    ))}
                    {(remove || edit || action || rowTools) && (
                      <td className="whitespace-nowrap px-4 py-3 text-end">
                        {action && (
                          <Button size="sm" variant="outline" disabled={saving} onClick={() => run(() => action.run(row))}>
                            {action.label(row)}
                          </Button>
                        )}
                        {rowTools?.(row, (work) => void run(work), saving)}
                        {edit && (
                          <Button
                            size="sm" variant="ghost" disabled={saving} aria-label={`Change ${noun}`}
                            onClick={() => { setAdding(false); setEditing(row); window.scrollTo({ top: 0 }); }}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                        {remove && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={saving}
                            aria-label={`Delete ${noun}`}
                            onClick={() => {
                              if (window.confirm(`Delete this ${noun}? This cannot be undone.`)) run(() => remove(row.id));
                            }}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            className="py-10"
            title={loading ? "Loading..." : error ? "Could not load" : query ? "Nothing matches your search" : `No ${title.toLowerCase()} yet`}
            description={!loading && !error && !query && create ? `Use "Add ${noun}" to create the first one.` : undefined}
          />
        )}
      </div>
    </section>
  );
}
