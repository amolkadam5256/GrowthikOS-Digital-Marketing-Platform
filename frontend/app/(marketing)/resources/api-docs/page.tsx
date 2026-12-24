import type { Metadata } from "next";
import { Code, Key, Webhook, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "API Documentation",
  description: "Developer docs for the GrowthikOS REST API.",
};

const endpoints = [
  {
    method: "POST",
    path: "/api/v1/auth/login",
    description: "Authenticate and receive access/refresh tokens.",
  },
  {
    method: "GET",
    path: "/api/v1/org",
    description: "Get current organization details and usage stats.",
  },
  {
    method: "GET",
    path: "/api/v1/whatsapp/messages",
    description: "List WhatsApp messages with pagination and filters.",
  },
  {
    method: "POST",
    path: "/api/v1/whatsapp/broadcasts",
    description: "Create and send a WhatsApp broadcast campaign.",
  },
  {
    method: "GET",
    path: "/api/v1/email/campaigns",
    description: "List email campaigns with status and metrics.",
  },
  {
    method: "POST",
    path: "/api/v1/crm/contacts",
    description: "Create a new contact in the CRM.",
  },
  {
    method: "GET",
    path: "/api/v1/crm/deals",
    description: "List deals with pipeline and stage filters.",
  },
  {
    method: "POST",
    path: "/api/v1/automation/workflows",
    description: "Create an automation workflow.",
  },
];

export default function ApiDocsPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20 text-center">
        <Code className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          API Documentation
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Integrate with GrowthikOS using our REST API. Build custom workflows
          and connect your existing tools.
        </p>
      </section>
      <section className="container-enterprise pb-8">
        <div className="grid gap-4 md:grid-cols-3 max-w-4xl mx-auto">
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Key className="h-6 w-6 text-primary-400 mx-auto mb-2" />
            <h3 className="font-bold text-foreground text-sm">Authentication</h3>
            <p className="mt-1 text-xs text-foreground/60">
              OAuth2 + JWT tokens
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Webhook className="h-6 w-6 text-primary-400 mx-auto mb-2" />
            <h3 className="font-bold text-foreground text-sm">Webhooks</h3>
            <p className="mt-1 text-xs text-foreground/60">
              Real-time event notifications
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Zap className="h-6 w-6 text-primary-400 mx-auto mb-2" />
            <h3 className="font-bold text-foreground text-sm">Rate Limits</h3>
            <p className="mt-1 text-xs text-foreground/60">
              1,000 req/min (Starter+)
            </p>
          </div>
        </div>
      </section>
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground mb-6">
          Key Endpoints
        </h2>
        <div className="max-w-4xl space-y-3">
          {endpoints.map((ep) => (
            <div
              key={ep.path}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-4"
            >
              <span className="shrink-0 rounded-lg bg-primary/10 px-2 py-1 text-xs font-mono font-bold text-primary-400">
                {ep.method}
              </span>
              <div>
                <code className="text-sm font-bold text-foreground">
                  {ep.path}
                </code>
                <p className="text-sm text-foreground/60 mt-1">
                  {ep.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
