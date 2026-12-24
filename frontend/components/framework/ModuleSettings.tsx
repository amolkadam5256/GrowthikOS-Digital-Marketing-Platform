"use client";

// ── Enterprise Module Framework – Module Settings ───────────────────────────
// Generic settings page for any module. Renders setting groups with fields,
// auto-saves, and provides save/reset actions.

import * as React from "react";
import { cn } from "@/lib/utils";
import type { ModuleManifest, SettingGroup, FieldDef, FieldOption } from "@/lib/framework/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, RotateCcw } from "lucide-react";

// ── Props ───────────────────────────────────────────────────────────────────
export type ModuleSettingsProps = {
  manifest: ModuleManifest;
  groups?: SettingGroup[];
  values?: Record<string, unknown>;
  isLoading?: boolean;
  isSaving?: boolean;
  onSave?: (values: Record<string, unknown>) => void;
  onReset?: () => void;
};

// ── Component ───────────────────────────────────────────────────────────────
export function ModuleSettings({
  manifest,
  groups = [],
  values = {},
  isLoading = false,
  isSaving = false,
  onSave,
  onReset,
}: ModuleSettingsProps) {
  const [localValues, setLocalValues] = React.useState<Record<string, unknown>>(values);

  const handleSave = () => {
    onSave?.(localValues);
  };

  const handleReset = () => {
    setLocalValues(values);
    onReset?.();
  };

  const updateValue = (name: string, value: unknown) => {
    setLocalValues((prev) => ({ ...prev, [name]: value }));
  };

  if (groups.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No settings configured for this module.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <Card key={group.id}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <group.icon className="h-5 w-5 text-muted-foreground" />
              <div>
                <CardTitle className="text-base">{group.label}</CardTitle>
                {group.description && (
                  <CardDescription>{group.description}</CardDescription>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {group.fields.map((field) => (
              <FormField
                key={field.name}
                field={field}
                value={localValues[field.name]}
                onChange={(v) => updateValue(field.name, v)}
              />
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" size="sm" onClick={handleReset} disabled={isSaving}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>
        <Button size="sm" onClick={handleSave} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}

// ── Form Field ──────────────────────────────────────────────────────────────
function FormField({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const id = `field-${field.name}`;

  switch (field.type) {
    case "text":
    case "email":
    case "url":
    case "number":
    case "password":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
          <Input
            id={id}
            type={field.type}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
          />
        </div>
      );

    case "textarea":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
          <Textarea
            id={id}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            rows={3}
          />
        </div>
      );

    case "switch":
      return (
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor={id}>{field.label}</Label>
            {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
          </div>
          <Switch
            id={id}
            checked={Boolean(value)}
            onCheckedChange={onChange}
          />
        </div>
      );

    case "select":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
          <Select value={String(value ?? "")} onValueChange={onChange}>
            <SelectTrigger id={id}>
              <SelectValue placeholder={field.placeholder ?? "Select..."} />
            </SelectTrigger>
            <SelectContent>
              {(field.options ?? []).map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case "checkbox":
      return (
        <div className="flex items-center gap-2">
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <Label htmlFor={id}>{field.label}</Label>
        </div>
      );

    default:
      return (
        <div className="space-y-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <Input
            id={id}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
          />
        </div>
      );
  }
}
