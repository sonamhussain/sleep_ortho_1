import { createFileRoute, Link } from "@tanstack/react-router";
import { Truck, PackageCheck, MapPin, Clock } from "lucide-react";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Shipping — SLEEP ORTHO" },
      {
        name: "description",
        content: "Free delivery across India on every SLEEP ORTHO mattress, with old mattress removal on request.",
      },
    ],
  }),
  component: Shipping,
});

const STEPS = [
  {
    icon: PackageCheck,
    title: "Order confirmed",
    copy: "You'll receive an email confirmation the moment your order is placed, with your estimated delivery window.",
  },
  {
    icon: Truck,
    title: "On its way",
    copy: "Your mattress ships in a compact box within 1-2 business days and is trackable end to end.",
  },
  {
    icon: MapPin,
    title: "Delivered to your door",
    copy: "Our courier partners deliver to your address — no need to be home for a scheduled slot in most cities.",
  },
  {
    icon: Clock,
    title: "Ready in minutes",
    copy: "Unbox, unroll, and let it expand for a few hours before your first night. Full instructions are in the box.",
  },
];

function Shipping() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Delivery</p>
          <h1 className="display-lg mt-4">Shipping</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Free delivery on every mattress, anywhere in India. Here's exactly how it works.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.title} className="border-t border-border pt-6">
              <step.icon className="size-6 text-primary" strokeWidth={1.25} />
              <h3 className="font-display mt-4 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto max-w-2xl space-y-8">
          <div>
            <h2 className="font-display text-xl">Delivery timelines</h2>
            <p className="mt-3 text-muted-foreground">
              Most orders arrive within 3–7 business days depending on your location. Metro cities
              (Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad, Pune, Kolkata) typically see delivery
              in 3–5 days; other locations may take up to 7 days.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Old mattress removal</h2>
            <p className="mt-3 text-muted-foreground">
              Ask for old mattress removal at checkout or by contacting support before delivery — our
              delivery partner will take your old mattress away at the time of drop-off in most serviceable
              pincodes.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Tracking your order</h2>
            <p className="mt-3 text-muted-foreground">
              Once your order ships, you'll receive a tracking link by email. You can also sign in to
              your <Link to="/account" className="link-underline">account</Link> to check order status
              at any time.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Shipping costs</h2>
            <p className="mt-3 text-muted-foreground">
              Standard delivery is free on every mattress order across India. There are no hidden
              handling or delivery fees added at checkout.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
