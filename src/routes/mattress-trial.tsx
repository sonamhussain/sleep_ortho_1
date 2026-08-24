import { createFileRoute, Link } from "@tanstack/react-router";
import { Moon, Truck, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/mattress-trial")({
  head: () => ({
    meta: [
      { title: "100-Night Trial — SLEEP ORTHO" },
      {
        name: "description",
        content: "Try any SLEEP ORTHO mattress at home for 100 nights, risk-free.",
      },
    ],
  }),
  component: MattressTrial,
});

const STEPS = [
  { icon: Truck, title: "Free delivery", copy: "Your mattress arrives compressed and ready to unbox — no setup fee, no fuss." },
  { icon: Moon, title: "Sleep on it for 100 nights", copy: "Give your body at least 30 nights to adjust before deciding — that's typically how long it takes to feel the difference." },
  { icon: RotateCcw, title: "Free returns if it's not right", copy: "Still not sold after 100 nights? We'll collect it for free and refund you in full." },
];

function MattressTrial() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Try Before You Commit</p>
          <h1 className="display-lg mt-4">The 100-Night Trial</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Choosing a mattress online is a leap of faith — so we remove the risk. Sleep on any SLEEP
            ORTHO mattress for up to 100 nights, and if it's not the right fit, send it back for free.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-8 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.title} className="border-t border-border pt-6 text-center sm:text-left">
              <step.icon className="mx-auto size-6 text-primary sm:mx-0" strokeWidth={1.25} />
              <h3 className="font-display mt-4 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto max-w-2xl space-y-8">
          <div>
            <h2 className="font-display text-xl">Why 100 nights?</h2>
            <p className="mt-3 text-muted-foreground">
              Your body needs time to adjust to any new mattress, especially if you're switching
              firmness or mattress type. Most sleepers notice the biggest difference between night 30
              and night 60 — so we give you well beyond that window to be sure.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">One trial, any mattress</h2>
            <p className="mt-3 text-muted-foreground">
              The trial applies to every mattress in the SLEEP ORTHO collection, at every size. If
              you'd rather try a different firmness partway through, contact us about a one-time
              exchange instead of a return.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">What happens if you return it</h2>
            <p className="mt-3 text-muted-foreground">
              See our full <Link to="/returns" className="link-underline">Returns</Link> page for the
              step-by-step process, or head to{" "}
              <Link to="/mattresses" className="link-underline">Shop Mattresses</Link> to start your
              trial today.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
