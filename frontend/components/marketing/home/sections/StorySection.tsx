import { capabilities, stats } from "../data";
import { Eyebrow } from "../ui";

export function StorySection() {
  return (
    <section id="about" className="border-b border-border py-20 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <Eyebrow>Growth engineering</Eyebrow>
          <h2 className="heading-section text-foreground">
            Marketing systems built like products, not one-off campaigns.
          </h2>
          <p className="mt-5 text-sm leading-8 text-muted-foreground">
            Growthik Media is a Pune-based digital marketing partner led by
            founder Amol Kadam. The team blends development, search, analytics,
            and performance marketing so your website becomes a measurable
            growth engine.
          </p>
          <p className="mt-4 text-sm leading-8 text-muted-foreground">
            The work starts with tracking and technical health: Core Web Vitals,
            GA4, GTM, Search Console, schema, local intent, and conversion
            paths. Only then do campaigns scale.
          </p>
          <div className="mt-9 grid border-s border-t border-border sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="border-b border-e border-border p-5"
              >
                <div className=" text-xl font-bold text-primary-400">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs leading-5 text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-8 text-foreground">
          <p className=" text-xl font-semibold leading-8">
            {
              '&quot;Marketing works best when it is measurable, fast, and built on a site that search engines and customers both understand.&quot;'
            }
          </p>
          <div className="mt-7 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary  font-bold">
              AK
            </div>
            <div>
              <div className="font-semibold">Amol Kadam</div>
              <div className="font-mono text-xs text-muted-foreground">
                Founder, Growthik Media
              </div>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            {capabilities.map((capability) => {
              const Icon = capability.icon;

              return (
                <span
                  key={capability.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground"
                >
                  <Icon className="h-3.5 w-3.5 text-primary-400" />
                  {capability.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
