import { Link, createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/reveal";
import editorial1 from "@/assets/editorial-1.jpg";
import editorial2 from "@/assets/editorial-2.jpg";
import editorial4 from "@/assets/editorial-4.jpg";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story — SLEEP ORTHO" },
      {
        name: "description",
        content:
          "Why we build mattresses slowly, from natural materials, with a decade-long warranty behind every one.",
      },
      { property: "og:title", content: "Our Story — SLEEP ORTHO" },
      {
        property: "og:description",
        content: "Considered materials, honest construction, and a calmer way to sleep.",
      },
    ],
  }),
  component: StoryPage,
});

function StoryPage() {
  return (
    <div className="pb-24">
      <section className="shell section-y">
        <div className="max-w-3xl">
          <p className="eyebrow">Our Story</p>
          <h1 className="display-xl mt-5">A quieter way to make a bed.</h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
            SLEEP ORTHO began with a simple frustration: mattresses were sold on jargon, not on rest.
            We started again — fewer models, better materials, and a decade of accountability
            behind every one.
          </p>
        </div>
      </section>

      <div className="bg-secondary/40">
        <div className="shell section-y grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <Reveal>
            <img
              src={editorial2}
              alt="Natural cotton and wool material swatches"
              loading="lazy"
              width={1200}
              height={900}
              className="aspect-4/3 w-full object-cover"
            />
          </Reveal>
          <Reveal delay={80}>
            <h2 className="display-md">Materials first</h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              Organic cotton covers, GOLS-certified latex, responsibly sourced wool and
              CertiPUR-certified foams. Every component is chosen for how it behaves after five
              years, not five minutes in a showroom.
            </p>
          </Reveal>
        </div>
      </div>

      <section className="shell section-y grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <Reveal className="lg:order-2">
          <img
            src={editorial4}
            alt="Calm bedroom corner with armchair and linen throw"
            loading="lazy"
            width={1200}
            height={900}
            className="aspect-4/3 w-full object-cover"
          />
        </Reveal>
        <Reveal delay={80} className="lg:order-1">
          <h2 className="display-md">Made to be lived on</h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            Our beds are tested for edge collapse, motion transfer and heat retention over
            simulated years of use. If something doesn't hold up in the lab, it never reaches a
            bedroom.
          </p>
          <Link
            to="/mattresses"
            className="link-underline mt-8 inline-block text-sm tracking-[0.16em] uppercase"
          >
            Shop the collection
          </Link>
        </Reveal>
      </section>

      <section className="shell">
        <Reveal>
          <img
            src={editorial1}
            alt="Sunlit bed with cream linen bedding"
            loading="lazy"
            width={1200}
            height={900}
            className="aspect-21/9 w-full object-cover"
          />
        </Reveal>
      </section>
    </div>
  );
}
