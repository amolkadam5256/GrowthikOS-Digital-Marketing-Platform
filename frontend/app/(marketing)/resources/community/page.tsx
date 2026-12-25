import type { Metadata } from "next";
import { whatsappLink } from "@/lib/company";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, Video, Calendar, Award } from "lucide-react";

export const metadata: Metadata = {
  title: "Community",
  description: "Learn and share with other marketers using GrowthikOS.",
};

export default function CommunityPage() {
  return (
    <div className="bg-background">
      <section className="page-hero under-header site-dark site-glow">
        <Users className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Community
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Share strategies, get help and grow together with other GrowthikOS users. We are setting the community up now.
        </p>
        <Button asChild size="lg" className="mt-8">
          <a href={whatsappLink("Hi, please add me to the GrowthikOS community.")} target="_blank" rel="noopener noreferrer">
            Ask to join on WhatsApp
          </a>
        </Button>
      </section>
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <MessageSquare className="h-6 w-6 text-primary-400 mx-auto mb-3" />
            <h3 className="font-bold text-foreground text-sm">Forum</h3>
            <p className="mt-1 text-xs text-foreground/60">
              Ask questions and share knowledge
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Video className="h-6 w-6 text-primary-400 mx-auto mb-3" />
            <h3 className="font-bold text-foreground text-sm">Webinars</h3>
            <p className="mt-1 text-xs text-foreground/60">
              Live sessions with experts
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Calendar className="h-6 w-6 text-primary-400 mx-auto mb-3" />
            <h3 className="font-bold text-foreground text-sm">Events</h3>
            <p className="mt-1 text-xs text-foreground/60">
              Meetups and workshops
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-center">
            <Award className="h-6 w-6 text-primary-400 mx-auto mb-3" />
            <h3 className="font-bold text-foreground text-sm">Champions</h3>
            <p className="mt-1 text-xs text-foreground/60">
              Top contributors get recognition
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
