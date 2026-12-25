"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { useApi } from "@/hooks/useApi";
import { crmService, type SetupStep } from "@/services/crmService";

const steps: { id: SetupStep; title: string; how: string; href: string }[] = [
  { id: "number", title: "Connect your WhatsApp number", how: "Needed to send and receive. You can do the other steps before this one.", href: "settings" },
  { id: "contacts", title: "Add your contacts", how: "Import a file from Excel, or add people one by one.", href: "contacts" },
  { id: "groups", title: "Make groups", how: "For example: buyers, new enquiries, dealers.", href: "groups" },
  { id: "templates", title: "Write a message template", how: "Meta checks every offer message before it may be sent. Write it here first.", href: "templates" },
  { id: "quick_replies", title: "Save quick replies", how: "Write the price, address and delivery time once.", href: "quick-replies" },
  { id: "keywords", title: "Add keywords", how: "Choose the answer for words such as price or address.", href: "keywords" },
  { id: "deals", title: "Add your first deal", how: "Follow every possible sale from new to won.", href: "pipeline" },
  { id: "team", title: "Invite your team", how: "Give each person their own login. Your plan decides how many people.", href: "/dashboard/team" },
];

const prepare = [
  "A mobile number for the business. If it is used in the WhatsApp app now, ask us before you change anything.",
  "A Facebook account that manages your business page.",
  "The legal name and address of your business, and a document such as GST or Udyam.",
  "Your website address, with the same business name on it.",
  "A card for Meta. Meta charges for messages separately.",
];

export default function WhatsAppSetup() {
  const { data, error } = useApi(crmService.setup);
  const done = data ? steps.filter((step) => data[step.id]).length : 0;
  const next = data && steps.find((step) => !data[step.id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Start here</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Do these steps from top to bottom. A step is ticked by itself when it is done.</p>
      </div>
      <ErrorNote>{error}</ErrorNote>
      {!data ? !error && <div className="h-80 animate-pulse rounded-xl bg-muted" /> : (
        <section className="rounded-xl border border-border bg-card p-5">
          <p className="mb-2 text-sm font-medium text-foreground">{`${done} of ${steps.length} steps done`}</p>
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(done / steps.length) * 100}%` }} />
          </div>
          <ol className="divide-y divide-border">
            {steps.map((step, index) => (
              <li key={step.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${data[step.id] ? "bg-success/15 text-success" : "bg-muted text-foreground"}`}>
                  {data[step.id] ? <Check className="h-4 w-4" aria-label="Done" /> : index + 1}
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <h2 id={`step-${step.id}`} className="text-sm font-bold text-foreground">{step.title}</h2>
                  <p className="text-sm text-muted-foreground">{step.how}</p>
                </div>
                <Link
                  aria-describedby={`step-${step.id}`}
                  href={step.href.startsWith("/") ? step.href : `/tools/whatsapp/${step.href}`}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${step === next ? "bg-primary text-white hover:bg-primary-600" : "border border-border text-foreground hover:bg-accent"}`}
                >
                  Open <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="heading-card text-foreground">Keep these ready</h2>
        <p className="mt-1 text-sm text-muted-foreground">With these, connecting your number takes only a few minutes:</p>
        <ul className="mt-3 list-disc space-y-1.5 ps-5 text-sm text-foreground">
          {prepare.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    </div>
  );
}
