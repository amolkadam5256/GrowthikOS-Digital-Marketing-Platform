"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  User,
  Building2,
  Users,
  Key,
  Bell,
  Plug,
  Shield,
  Save,
  Plus,
  Trash2,
  Copy,
} from "lucide-react";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "organization", label: "Organization", icon: Building2 },
  { id: "team", label: "Team", icon: Users },
  { id: "api-keys", label: "API Keys", icon: Key },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations", label: "Integrations", icon: Plug },
];

const teamMembers = [
  {
    name: "John Doe",
    email: "john@company.com",
    role: "Owner",
    status: "active",
  },
  {
    name: "Priya Sharma",
    email: "priya@company.com",
    role: "Admin",
    status: "active",
  },
  {
    name: "Rahul Kumar",
    email: "rahul@company.com",
    role: "Editor",
    status: "active",
  },
  {
    name: "Sneha Patel",
    email: "sneha@company.com",
    role: "Viewer",
    status: "pending",
  },
];

const apiKeys = [
  {
    name: "Production API",
    key: "gk_live_...a4f2",
    created: "Jan 5, 2025",
    lastUsed: "2 hours ago",
  },
  {
    name: "Staging API",
    key: "gk_test_...b8c1",
    created: "Dec 20, 2024",
    lastUsed: "1 day ago",
  },
];

const integrations = [
  {
    name: "Google Analytics",
    description: "Track website events and conversions",
    connected: true,
  },
  {
    name: "Meta Pixel",
    description: "Track Facebook ad conversions",
    connected: true,
  },
  {
    name: "Zapier",
    description: "Connect 5,000+ apps via Zapier",
    connected: false,
  },
  {
    name: "Slack",
    description: "Get notifications in Slack channels",
    connected: false,
  },
  { name: "Webhook", description: "Custom webhook endpoints", connected: true },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div>
      <h1 className="heading-app text-foreground mb-4">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <nav className="lg:w-56 shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition",
                activeTab === tab.id
                  ? "bg-primary/20 text-primary-400"
                  : "text-foreground/50 hover:text-foreground/80 hover:bg-accent",
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 rounded-xl border border-border bg-card p-6">
          {activeTab === "profile" && <ProfileSettings />}
          {activeTab === "organization" && <OrgSettings />}
          {activeTab === "team" && <TeamSettings />}
          {activeTab === "api-keys" && <ApiKeysSettings />}
          {activeTab === "notifications" && <NotificationSettings />}
          {activeTab === "integrations" && <IntegrationsSettings />}
        </div>
      </div>
    </div>
  );
}

function ProfileSettings() {
  return (
    <div className="space-y-6">
      <h2 className="heading-card text-foreground">Profile Settings</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Full Name
          </label>
          <Input
            placeholder="Your name"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Email
          </label>
          <Input
            placeholder="john@company.com"
            type="email"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Phone
          </label>
          <Input
            placeholder="+91 98765 43210"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Bio
          </label>
          <Textarea
            placeholder="Your role and company"
            rows={3}
            className="bg-muted border-border text-foreground"
          />
        </div>
      </div>
      <Button className="bg-primary hover:bg-primary-600 text-white">
        <Save className="h-4 w-4 mr-2" /> Save Changes
      </Button>
    </div>
  );
}

function OrgSettings() {
  return (
    <div className="space-y-6">
      <h2 className="heading-card text-foreground">Organization Settings</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Organization Name
          </label>
          <Input
            placeholder="Your company name"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Custom Domain
          </label>
          <Input
            placeholder="app.yourcompany.com"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Industry
          </label>
          <Input
            placeholder="E-commerce"
            className="bg-muted border-border text-foreground"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground/70 mb-1.5">
            Company Size
          </label>
          <Input
            placeholder="11-50"
            className="bg-muted border-border text-foreground"
          />
        </div>
      </div>
      <Button className="bg-primary hover:bg-primary-600 text-white">
        <Save className="h-4 w-4 mr-2" /> Save Changes
      </Button>
    </div>
  );
}

function TeamSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="heading-card text-foreground">Team Members</h2>
        <Button
          size="sm"
          className="bg-primary hover:bg-primary-600 text-white"
        >
          <Plus className="h-4 w-4 mr-1" /> Invite
        </Button>
      </div>
      <div className="space-y-2">
        {teamMembers.map((m) => (
          <div
            key={m.email}
            className="flex items-center justify-between rounded-lg border border-border bg-muted p-4"
          >
            <div>
              <p className="text-sm font-bold text-foreground">{m.name}</p>
              <p className="text-xs text-foreground/50">{m.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-muted px-3 py-0.5 text-xs font-medium text-foreground/70">
                {m.role}
              </span>
              {m.status === "pending" && (
                <span className="text-xs text-muted-foreground">Pending</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApiKeysSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="heading-card text-foreground">API Keys</h2>
        <Button
          size="sm"
          className="bg-primary hover:bg-primary-600 text-white"
        >
          <Plus className="h-4 w-4 mr-1" /> New Key
        </Button>
      </div>
      <div className="space-y-3">
        {apiKeys.map((k) => (
          <div
            key={k.name}
            className="flex items-center justify-between rounded-lg border border-border bg-muted p-4"
          >
            <div>
              <p className="text-sm font-bold text-foreground">{k.name}</p>
              <code className="text-xs text-foreground/50">{k.key}</code>
            </div>
            <div className="flex items-center gap-3">
              <button className="text-foreground/40 hover:text-foreground">
                <Copy className="h-4 w-4" />
              </button>
              <button className="text-foreground/40 hover:text-destructive-text">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-foreground/40">
        Created: {apiKeys[0].created} | Last used: {apiKeys[0].lastUsed}
      </p>
    </div>
  );
}

function NotificationSettings() {
  const prefs = [
    {
      label: "Email notifications",
      description: "Campaign delivery reports, billing alerts",
      enabled: true,
    },
    {
      label: "WhatsApp notifications",
      description: "Important alerts via WhatsApp",
      enabled: true,
    },
    {
      label: "Push notifications",
      description: "Browser push for real-time alerts",
      enabled: false,
    },
    {
      label: "Weekly digest",
      description: "Summary of marketing performance every Monday",
      enabled: true,
    },
    {
      label: "Product updates",
      description: "New features and improvements",
      enabled: false,
    },
  ];
  return (
    <div className="space-y-6">
      <h2 className="heading-card text-foreground">
        Notification Preferences
      </h2>
      <div className="space-y-4">
        {prefs.map((pref) => (
          <div
            key={pref.label}
            className="flex items-center justify-between rounded-lg border border-border bg-muted p-4"
          >
            <div>
              <p className="text-sm font-bold text-foreground">{pref.label}</p>
              <p className="text-xs text-foreground/50">{pref.description}</p>
            </div>
            <button
              className={cn(
                "relative h-6 w-11 rounded-full transition",
                pref.enabled ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-background transition",
                  pref.enabled ? "left-5.5" : "left-0.5",
                )}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function IntegrationsSettings() {
  return (
    <div className="space-y-6">
      <h2 className="heading-card text-foreground">Integrations</h2>
      <div className="space-y-3">
        {integrations.map((int) => (
          <div
            key={int.name}
            className="flex items-center justify-between rounded-lg border border-border bg-muted p-4"
          >
            <div>
              <p className="text-sm font-bold text-foreground">{int.name}</p>
              <p className="text-xs text-foreground/50">{int.description}</p>
            </div>
            <Button
              size="sm"
              variant={int.connected ? "outline" : "default"}
              className={cn(
                !int.connected &&
                  "bg-primary hover:bg-primary-600 text-white",
                int.connected && "border-border text-foreground",
              )}
            >
              {int.connected ? "Disconnect" : "Connect"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
