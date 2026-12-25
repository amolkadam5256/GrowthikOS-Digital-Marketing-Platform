import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Release Notes",
  description: "Latest updates, new features, and improvements to GrowthikOS.",
};

/** Newest first. Only write what is really in the product. */
const releases = [
  { date: "December 2026", title: "New public website", items: ["New design with demos of every product", "Pages for AI agents, integrations and demo booking", "The roadmap now shows exactly what works and what does not"] },
  { date: "December 2026", title: "Eleven Indian languages", items: ["The website, sign-in and dashboard can be read in eleven Indian languages", "Urdu is shown from right to left"] },
  { date: "December 2026", title: "Teams, devices and roles", items: ["Every plan has a fixed number of people and devices", "You can see and close every signed-in device", "Create your own roles and transfer ownership"] },
  { date: "December 2026", title: "Accounts and lists", items: ["Password reset and email confirmation", "Contacts, campaigns and templates are saved for WhatsApp and email"] },
];

export default function ReleaseNotesPage() {
  return (
    <div>
      <section className="page-hero under-header site-dark site-glow">
        <h1 className="heading-page">Release Notes</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">Latest updates, new features, and improvements to GrowthikOS.</p>
      </section>
      <section className="container-enterprise max-w-4xl! py-20">
        {releases.map((release) => (
          <article key={release.title} className="grid grid-cols-1 gap-4 border-b border-border py-10 md:grid-cols-[12rem_1fr]">
            <p className="pt-1.5 text-muted-foreground">{release.date}</p>
            <div><h2 className="poster text-3xl">{release.title}</h2><ul className="mt-5 list-disc space-y-2 ps-5 leading-7 text-muted-foreground marker:text-primary-400">{release.items.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </article>
        ))}
      </section>
    </div>
  );
}
