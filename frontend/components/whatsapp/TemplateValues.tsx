"use client";

import { Field } from "@/components/shared/Field";
import { Input } from "@/components/ui/input";

export type Filled = { values: string[]; noName: string };

/** Every part has a text, and there is a word for people without a name. */
export const isFilled = (variables: string[], { values, noName }: Filled, person?: string | null) =>
  variables.every((_, i) => values[i]?.trim()) && (!!person || !!noName.trim() || !values.some((value) => value.includes("{name}")));

/** Meta's order: numbers by size, names as they appear. The server uses the same rule. */
const inOrder = (variables: string[]) =>
  variables.every((name) => /^\d+$/.test(name)) ? [...variables].sort((a, b) => Number(a) - Number(b)) : variables;

/** The template as people will read it, with one box for each changing part. */
export function TemplateValues({ body, variables, filled, onChange, person }: {
  body: string; variables: string[]; filled: Filled; onChange: (filled: Filled) => void; person?: string | null;
}) {
  const order = inOrder(variables);
  const usesName = filled.values.some((value) => value.includes("{name}"));
  const shown = body.replace(/\{\{\s*(\w+)\s*\}\}/g, (all, name: string) =>
    (filled.values[order.indexOf(name)] || all).replaceAll("{name}", person || filled.noName || "{name}"));

  return (
    <div className="space-y-4">
      {order.map((name, index) => (
        <Field key={name} label={`Text for {{${name}}}`}>
          {(id) => (
            <div className="flex gap-2">
              <Input
                id={id}
                value={filled.values[index] ?? ""}
                maxLength={500}
                onChange={(e) => onChange({ ...filled, values: order.map((_, i) => (i === index ? e.target.value : filled.values[i] ?? "")) })}
              />
              <button
                type="button"
                className="shrink-0 rounded-lg border border-border px-3 text-sm text-foreground transition hover:bg-accent"
                onClick={() => onChange({ ...filled, values: order.map((_, i) => (i === index ? "{name}" : filled.values[i] ?? "")) })}
              >
                Use name
              </button>
            </div>
          )}
        </Field>
      ))}
      {usesName && (
        <Field label="When the name is not known" hint="For example: friend, customer.">
          {(id) => <Input id={id} value={filled.noName} maxLength={60} onChange={(e) => onChange({ ...filled, noName: e.target.value })} />}
        </Field>
      )}
      <div>
        <p className="mb-1.5 text-sm font-medium text-foreground">Preview</p>
        <p translate="no" className="whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 text-sm text-foreground">{shown}</p>
      </div>
    </div>
  );
}
