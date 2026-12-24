"use client";

import React, { useEffect, useState } from "react";
import { useCan } from "@/store";
import { getBuiltInRoles, getRoles, getPermissions, createRole, deleteRole, type BuiltInRole, type Role, type Permission } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [builtIn, setBuiltIn] = useState<BuiltInRole[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const canManage = useCan("roles.manage");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", slug: "", description: "" });
  const [selectedPerms, setSelectedPerms] = useState<number[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    Promise.all([getRoles().catch(() => []), getPermissions().catch(() => []), getBuiltInRoles().catch(() => [])])
      .then(([r, p, b]) => { setRoles(r); setPermissions(p); setBuiltIn(b); setLoading(false); });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const role = await createRole({ ...newRole, permission_ids: selectedPerms });
      setRoles((prev) => [...prev, role]);
      setShowCreate(false);
      setNewRole({ name: "", slug: "", description: "" });
      setSelectedPerms([]);
      setMsg("Role created");
      setTimeout(() => setMsg(""), 3000);
    } catch (err: unknown) { setMsg(err instanceof Error ? err.message : "Could not add the role."); }
  };

  const handleDelete = async (roleId: number) => {
    if (!confirm("Delete this role?")) return;
    try {
      await deleteRole(roleId);
      setRoles((prev) => prev.filter((r) => r.id !== roleId));
    } catch (err: unknown) { setMsg(err instanceof Error ? err.message : "Could not delete the role."); }
  };

  const togglePerm = (id: number) => {
    setSelectedPerms((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]);
  };

  const permGroups = permissions.reduce<Record<string, Permission[]>>((acc, p) => {
    (acc[p.resource] = acc[p.resource] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading-app text-foreground">Roles</h1>
          <p className="text-sm text-foreground/50">Six built-in roles, plus your own roles that add extra rights to a person.</p>
        </div>
        {canManage && (
          <Button onClick={() => setShowCreate(!showCreate)} className="bg-primary hover:bg-primary-600 text-white">
            {showCreate ? "Cancel" : "Create role"}
          </Button>
        )}
      </div>

      {msg && (
        <div className={`rounded-lg p-3 text-sm ${msg.includes("created") ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>{msg}</div>
      )}

      {showCreate && (
        <Card>
          <CardHeader><CardTitle>New Role</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Name</label>
                  <Input value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Short name</label>
                  <Input value={newRole.slug} onChange={(e) => setNewRole({ ...newRole, slug: e.target.value })} required pattern="[a-z0-9_\-]+" title="Small letters, numbers, _ and -" placeholder="e.g. marketing_lead" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                <Input value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Permissions</label>
                <div className="grid gap-4 sm:grid-cols-2">
                  {Object.entries(permGroups).map(([resource, perms]) => (
                    <div key={resource}>
                      <p className="text-xs font-bold text-foreground/60 uppercase mb-1">{resource}</p>
                      {perms.map((perm) => (
                        <label key={perm.id} className="flex items-center gap-2 py-1">
                          <input type="checkbox" checked={selectedPerms.includes(perm.id)} onChange={() => togglePerm(perm.id)} className="h-4 w-4 rounded" />
                          <span className="text-sm text-foreground/70">{perm.name}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <Button type="submit" className="bg-primary hover:bg-primary-600 text-white">Create Role</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Built-in roles">
        {builtIn.map((role) => (
          <div key={role.slug} className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-bold text-foreground">{role.name}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{role.description}</p>
            <p className="mt-3 text-xs text-foreground/70">
              {role.permissions.length === permissions.length ? "Everything" : `${role.permissions.length} of ${permissions.length} rights`}
            </p>
          </div>
        ))}
      </section>
      <h2 className="heading-card text-foreground">Your own roles</h2>
      {!loading && roles.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}

      {/* Roles Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          [1,2,3,4,5,6].map(i => <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />)
        ) : (
          roles.map((role) => (
            <Card key={role.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{role.name}</h3>
                    <p className="text-xs text-foreground/50 mt-0.5">{role.slug}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {role.is_system && (
                      <span className="rounded-full bg-primary/10 text-primary-400 px-2 py-0.5 text-xs">System</span>
                    )}
                    {canManage && !role.is_system && (
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(role.id)} className="text-destructive-text h-7">
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
                {role.description && <p className="text-xs text-foreground/50 mt-2">{role.description}</p>}
                <div className="mt-3 flex flex-wrap gap-1">
                  {role.permissions.slice(0, 5).map((p) => (
                    <span key={p.id} className="rounded-lg bg-muted px-1.5 py-0.5 text-xs text-foreground/50">{p.slug}</span>
                  ))}
                  {role.permissions.length > 5 && (
                    <span className="text-xs text-foreground/40">+{role.permissions.length - 5} more</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
