import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: [
      { title: "Returns — SLEEP ORTHO" },
      {
        name: "description",
        content: "Free returns within your 100-night trial — no questions asked. Here's how the process works.",
      },
    ],
  }),
  component: Returns,
});

function Returns() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Returns & Refunds</p>
          <h1 className="display-lg mt-4">Returns</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Every mattress comes with a 100-night trial. If it isn't right, we'll make it right — free
            of charge.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y mx-auto max-w-2xl space-y-8">
          <div>
            <h2 className="font-display text-xl">How the 100-night trial works</h2>
            <p className="mt-3 text-muted-foreground">
              Sleep on it for at least 30 nights to let your body adjust to a new mattress — most
              sleepers need that long to feel the difference. If you're still not satisfied any time in
              the following 70 nights, contact us for a free return or exchange.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">How to start a return</h2>
            <p className="mt-3 text-muted-foreground">
              Reach out via our <Link to="/contact" className="link-underline">Contact page</Link> with
              your order number. We'll schedule a free pickup and process your refund to the original
              payment method once the mattress is collected — typically within 7–10 business days.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Exchanges</h2>
            <p className="mt-3 text-muted-foreground">
              Prefer a different firmness or model instead of a refund? Let us know when you contact
              support and we'll arrange a one-time free exchange within the trial period.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Condition requirements</h2>
            <p className="mt-3 text-muted-foreground">
              Please use a mattress protector from the first night. A protected mattress in normal used
              condition qualifies for a full refund — stains or damage not caused by normal use may
              affect eligibility.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Non-returnable items</h2>
            <p className="mt-3 text-muted-foreground">
              Final-sale and clearance items are excluded from the trial and return policy; this is
              noted on the product page at checkout.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
