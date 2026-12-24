"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Save,
  Phone,
  Globe,
  Key,
  Shield,
  Webhook,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  ExternalLink,
} from "lucide-react";

const webhookEvents = [
  { event: "messages", description: "Incoming message events", enabled: true },
  { event: "message_status", description: "Delivery, read, and failed status updates", enabled: true },
  { event: "message_template_status", description: "Template approval/rejection updates", enabled: true },
  { event: "phone_number_quality", description: "Phone number health alerts", enabled: false },
  { event: "account_review", description: "Business account review updates", enabled: false },
];

export default function WhatsAppSettings() {
  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">WhatsApp Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Business number, webhook status, API connection, and profile details
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {[
          { id: "general", label: "General" },
          { id: "api", label: "API Config" },
          { id: "webhooks", label: "Webhooks" },
          { id: "security", label: "Security" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition border-b-2 -mb-px",
              activeTab === tab.id
                ? "border-primary text-primary-400"
                : "border-transparent text-muted-foreground hover:text-foreground/80",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="space-y-6">
          {/* Business Profile */}
          <section className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-4">
              <Phone className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Business Profile</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Business Name</label>
                <input
                  defaultValue="Growthik Media"
                  className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Phone Number</label>
                <div className="flex items-center gap-2">
                  <input
                    defaultValue="+91 98765 43210"
                    readOnly
                    className="flex-1 rounded-lg bg-surface border border-border px-3 py-2 text-sm text-muted-foreground"
                  />
                  <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-2xs font-bold text-primary-400">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Business Category</label>
                <select className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
                  <option value="technology">Technology</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="services">Services</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Timezone</label>
                <select className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
                  <option>Asia/Kolkata (IST, UTC+5:30)</option>
                  <option>UTC</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Business Description</label>
                <textarea
                  defaultValue="GrowthikOS - All-in-one digital marketing platform for WhatsApp automation, email marketing, and CRM."
                  rows={3}
                  className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50 resize-none"
                />
              </div>
            </div>
          </section>

          {/* Connection Status */}
          <section className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Connection Status</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-primary-400" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Meta Cloud API</p>
                    <p className="text-xs text-muted-foreground">Connected via official WhatsApp Business Platform</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary-400">Active</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-primary-400" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Phone Number Quality</p>
                    <p className="text-xs text-muted-foreground">High quality rating - no sending restrictions</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary-400">High</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Business Verification</p>
                    <p className="text-xs text-muted-foreground">Business verification pending for higher messaging limits</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-primary-400 hover:text-primary-300 transition">
                  Verify Now
                </button>
              </div>
            </div>
          </section>

          <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-400 transition">
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </div>
      )}

      {/* API Config */}
      {activeTab === "api" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-4">
              <Key className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">API Credentials</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Access Token</label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    defaultValue="EAAxxxxxxxxxxxxxxxxxxx"
                    readOnly
                    className="flex-1 rounded-lg bg-surface border border-border px-3 py-2 text-sm text-muted-foreground font-mono"
                  />
                  <button className="h-9 w-9 grid place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button className="h-9 w-9 grid place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Phone Number ID</label>
                <input
                  defaultValue="123456789012345"
                  readOnly
                  className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-muted-foreground font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">WhatsApp Business Account ID</label>
                <input
                  defaultValue="98765432109876"
                  readOnly
                  className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-muted-foreground font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">API Version</label>
                <select className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50">
                  <option>v21.0 (Latest)</option>
                  <option>v20.0</option>
                  <option>v19.0</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="heading-card text-foreground mb-4">Rate Limits</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted-foreground">Messaging Limit</p>
                <p className="text-xl font-bold text-foreground mt-1">250,000</p>
                <p className="text-xs text-muted-foreground">per 24 hours</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted-foreground">API Rate Limit</p>
                <p className="text-xl font-bold text-foreground mt-1">80</p>
                <p className="text-xs text-muted-foreground">requests per second</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted-foreground">Current Usage</p>
                <p className="text-xl font-bold text-primary-400 mt-1">85%</p>
                <p className="text-xs text-muted-foreground">Approaching limit</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Webhooks */}
      {activeTab === "webhooks" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-4">
              <Webhook className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Webhook Configuration</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Callback URL</label>
                <div className="flex items-center gap-2">
                  <input
                    defaultValue="https://api.growthikos.com/webhooks/whatsapp"
                    className="flex-1 rounded-lg bg-surface border border-border px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-primary/50"
                  />
                  <button className="rounded-lg border border-primary/30 px-3 py-2 text-xs font-bold text-primary-400 hover:bg-primary/10 transition">
                    Test
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1.5">Verify Token</label>
                <input
                  defaultValue="gk_whatsapp_verify_token_xxxxx"
                  readOnly
                  className="w-full rounded-lg bg-surface border border-border px-3 py-2 text-sm text-muted-foreground font-mono"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="heading-card text-foreground mb-4">Subscribed Events</h2>
            <div className="space-y-2">
              {webhookEvents.map((evt) => (
                <div
                  key={evt.event}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">{evt.event}</p>
                    <p className="text-xs text-muted-foreground">{evt.description}</p>
                  </div>
                  <button
                    className={cn(
                      "relative h-6 w-11 rounded-full transition",
                      evt.enabled ? "bg-primary" : "bg-surface-strong",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-5 w-5 rounded-full bg-white transition",
                        evt.enabled ? "start-5.5" : "start-0.5",
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Security */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Security & Permissions</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div>
                  <p className="text-sm font-bold text-foreground">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground">Require 2FA for WhatsApp API access</p>
                </div>
                <button className="relative h-6 w-11 rounded-full bg-primary transition">
                  <span className="absolute top-0.5 start-5.5 h-5 w-5 rounded-full bg-white transition" />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div>
                  <p className="text-sm font-bold text-foreground">IP Allowlist</p>
                  <p className="text-xs text-muted-foreground">Restrict API access to specific IP addresses</p>
                </div>
                <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-surface transition">
                  Configure
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div>
                  <p className="text-sm font-bold text-foreground">Team Permissions</p>
                  <p className="text-xs text-muted-foreground">Control who can send broadcasts and manage templates</p>
                </div>
                <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-surface transition">
                  Manage
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                <div>
                  <p className="text-sm font-bold text-foreground">Audit Log</p>
                  <p className="text-xs text-muted-foreground">View all API actions and configuration changes</p>
                </div>
                <button className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-surface transition">
                  <ExternalLink className="h-3 w-3" />
                  View Log
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
