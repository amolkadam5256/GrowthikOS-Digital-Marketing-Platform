import Link from "next/link";
import { BookOpen, GraduationCap, Users, Video } from "lucide-react";
import { Section } from "../ui";

const items = [
  { icon: GraduationCap, title: "Academy", copy: "Courses on each channel.", href: "/resources/academy" },
  { icon: BookOpen, title: "Documentation", copy: "How every feature works.", href: "/resources/documentation" },
  { icon: Video, title: "Tutorials", copy: "Step-by-step guides.", href: "/resources/tutorials" },
  { icon: Users, title: "Community", copy: "Learn with other marketers.", href: "/resources/community" },
];

export function LearningCenter() {
  return (
    <Section tone="card" title="Learn as you go">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Link key={item.title} href={item.href} className="rounded-xl border border-border bg-background p-6 transition-colors hover:border-primary/60">
            <item.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
            <h3 className="heading-card mt-5 text-foreground">{item.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{item.copy}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}
