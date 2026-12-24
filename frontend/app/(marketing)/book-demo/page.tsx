import type { Metadata } from "next";
import { DemoForm } from "@/components/site/DemoForm";
import { PageHero } from "@/components/site/PageHero";
import { PlayMark } from "@/components/site/kit";

export const metadata: Metadata = { title: "Book a demo", description: "See GrowthikOS in a call with our team in Pune. Choose a day and a time that suits you." };

export default function BookDemoPage() {
  return (
    <PageHero title="See it with your own questions" copy="Tell us what you want to see. We show you what works today and what is still being built." className="lg:items-start">
      <div className="site rounded-3xl p-6 shadow-2xl sm:p-9">
        <DemoForm />
        <ul className="mt-8 space-y-2.5 border-t border-border pt-6 text-sm text-muted-foreground">
          {["We answer Monday to Friday 10 AM to 7 PM, Saturday 10 AM to 4 PM.", "The call is free and there is no obligation."].map((line) => <li key={line} className="flex items-center gap-3"><PlayMark className="text-(--ember)" />{line}</li>)}
        </ul>
      </div>
    </PageHero>
  );
}
