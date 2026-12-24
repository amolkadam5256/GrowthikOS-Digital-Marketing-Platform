import { whyCards } from "../data";
import { Eyebrow } from "../ui";

export function WhyChoose() {
  return (
    <section className="border-b border-border bg-muted py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <Eyebrow>Local expertise</Eyebrow>
          <h2 className="heading-section text-foreground">
            Why Pune businesses choose Growthik.
          </h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {whyCards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                key={card.title}
                className="rounded-lg border border-border bg-card p-7"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary-400" />
                </div>
                <h3 className=" text-lg font-bold">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {card.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
