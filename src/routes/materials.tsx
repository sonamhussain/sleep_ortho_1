import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/materials")({
  head: () => ({
    meta: [
      { title: "Materials — SLEEP ORTHO" },
      {
        name: "description",
        content: "The foams, coils, latex, and covers we build every SLEEP ORTHO mattress from, and why we chose them.",
      },
    ],
  }),
  component: Materials,
});

const MATERIALS = [
  {
    title: "CertiPUR-US certified foams",
    copy: "Our memory and support foams are certified low in VOCs, made without ozone depleters, mercury, lead, formaldehyde, or banned flame retardants.",
  },
  {
    title: "Pocketed micro-coils",
    copy: "Individually wrapped steel coils flex independently, isolating motion and contouring to your body without disturbing a partner.",
  },
  {
    title: "GOLS-certified natural latex",
    copy: "Sourced from sustainably tapped rubber trees and certified by the Global Organic Latex Standard for buoyant, breathable support.",
  },
  {
    title: "Organic cotton & wool covers",
    copy: "Breathable, naturally temperature-regulating covers finished without harsh chemical treatments.",
  },
  {
    title: "Phase-change cooling fibres",
    copy: "Used in our cooling range to absorb and release heat through the night, keeping the sleep surface temperature-neutral.",
  },
  {
    title: "Graphite-infused foam",
    copy: "Conducts heat away from the body faster than standard foam, paired with airflow channels for warm sleepers.",
  },
];

function Materials() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">What We're Made Of</p>
          <h1 className="display-lg mt-4">Materials</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Every layer is chosen for a reason — support, breathability, or honest sourcing. Here's
            what goes into a SLEEP ORTHO mattress.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIALS.map((m) => (
            <div key={m.title} className="border-t border-border pt-6">
              <h3 className="font-display text-lg">{m.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-xl">Testing & certification</h2>
          <p className="mt-3 text-muted-foreground">
            Materials used across the collection vary by model — check the "Materials" section on
            each product page for the exact build of the mattress you're considering. Specific
            certifications are noted there when applicable.
          </p>
        </div>
      </section>
    </>
  );
}
