import { Section } from "../ui";

type Testimonial = { quote: string; name: string; role: string };

/**
 * Add real customer quotes here, with the customer's permission.
 * The section stays hidden while this list is empty.
 */
const testimonials: Testimonial[] = [];

export function TestimonialsSection() {
  if (testimonials.length === 0) return null;

  return (
    <Section title="What customers say">
      <div className="grid gap-4 lg:grid-cols-3">
        {testimonials.map((item) => (
          <figure key={item.name} className="flex flex-col rounded-xl border border-border bg-card p-6">
            <blockquote className="flex-1 text-base leading-7 text-foreground/85">{item.quote}</blockquote>
            <figcaption className="mt-6 text-sm">
              <span className="block font-semibold text-foreground">{item.name}</span>
              <span className="text-muted-foreground">{item.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
