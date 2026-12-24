import Link from "next/link";
import { ArrowRight, Bot, LineChart, PenLine, Sparkles, Zap } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "../ui";

const capabilities = [
  { name: "SEO suggestions", icon: LineChart },
  { name: "Ad copy", icon: Zap },
  { name: "Content drafts", icon: PenLine },
  { name: "Workflow ideas", icon: Bot },
];

export function AiAssistantSection() {
  return (
    <section className="border-y border-border bg-card py-16 text-foreground sm:py-24">
      <div className="container-enterprise grid items-center gap-12 lg:grid-cols-2">
        <FadeIn>
          <Eyebrow>Growthik AI</Eyebrow>
          <h2 className="heading-section">Your intelligent copilot for business growth</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Ask in plain words. Growthik AI drafts posts and ads, explains what changed in your
            numbers, and suggests the next step for each channel.
          </p>
          <ul className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            {capabilities.map((cap) => (
              <li key={cap.name} className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm font-medium">
                <cap.icon className="h-5 w-5 text-primary-400" aria-hidden="true" />
                {cap.name}
              </li>
            ))}
          </ul>
          <Link href="/products/ai-assistant" className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary-400 hover:text-primary-300">
            Explore the AI assistant
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </FadeIn>

        <FadeIn>
          <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-background lg:ml-auto lg:mr-0">
            <div className="flex items-center gap-2 border-b border-border p-4 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary-400" aria-hidden="true" /> Growthik AI
              <span className="ml-auto text-xs font-normal text-muted-foreground">Example chat</span>
            </div>
            <div className="space-y-4 p-4 text-sm leading-6 sm:p-6">
              <p className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-primary px-4 py-3 text-white">
                Review our SEO this quarter and suggest keywords for the next one.
              </p>
              <div className="max-w-[90%] rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3 text-foreground/85">
                <p>Your best page is the pricing guide. Two topics are close to page one:</p>
                <ul className="mt-2 list-inside list-disc text-muted-foreground">
                  <li>marketing automation for clinics</li>
                  <li>WhatsApp marketing in Pune</li>
                </ul>
                <p className="mt-2">Shall I draft an outline for the first one?</p>
              </div>
              <p className="ml-auto w-fit rounded-xl rounded-tr-sm bg-primary px-4 py-3 text-white">
                Yes, go ahead.
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
