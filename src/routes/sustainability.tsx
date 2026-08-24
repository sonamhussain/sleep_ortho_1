import { createFileRoute } from "@tanstack/react-router";
import { Leaf, Recycle, Factory } from "lucide-react";

export const Route = createFileRoute("/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability — SLEEP ORTHO" },
      {
        name: "description",
        content: "How SLEEP ORTHO approaches sourcing, packaging, and long-lasting products.",
      },
    ],
  }),
  component: Sustainability,
});

const PILLARS = [
  {
    icon: Leaf,
    title: "Responsible sourcing",
    copy: "We prioritize CertiPUR-US certified foams, GOLS-certified natural latex, and organic cotton and wool covers wherever a mattress calls for them.",
  },
  {
    icon: Recycle,
    title: "Less packaging waste",
    copy: "Mattresses ship compressed in a single box rather than bulky crating, cutting the shipping volume and packaging material by more than half compared to traditional mattress delivery.",
  },
  {
    icon: Factory,
    title: "Built to last",
    copy: "A mattress that lasts a decade instead of three or four years is the single biggest lever we have — every model is backed by a 10-year warranty to hold that standard.",
  },
];

function Sustainability() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Our Approach</p>
          <h1 className="display-lg mt-4">Sustainability</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            We don't claim to be perfect — but every material choice, every box, and every warranty
            term is made with longevity and lower impact in mind.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-10 sm:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="border-t border-border pt-6">
              <p.icon className="size-6 text-primary" strokeWidth={1.25} />
              <h3 className="font-display mt-4 text-lg">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-xl">Old mattress removal</h2>
          <p className="mt-3 text-muted-foreground">
            When you order a new mattress, ask about old mattress removal at checkout — our delivery
            partners take away your old mattress at the time of drop-off in most serviceable pincodes,
            diverting it from an at-home disposal that often ends up in landfill.
          </p>
        </div>
      </section>
    </>
  );
}
