import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/warranty")({
  head: () => ({
    meta: [
      { title: "Warranty — SLEEP ORTHO" },
      {
        name: "description",
        content: "Every SLEEP ORTHO mattress is backed by a 10-year limited warranty against manufacturing defects.",
      },
    ],
  }),
  component: Warranty,
});

function Warranty() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <ShieldCheck className="mx-auto size-10 text-primary" strokeWidth={1} />
          <h1 className="display-lg mt-6">10-Year Warranty</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Every SLEEP ORTHO mattress is built to last and backed by a 10-year limited warranty
            against manufacturing defects.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y mx-auto max-w-2xl space-y-8">
          <div>
            <h2 className="font-display text-xl">What's covered</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>Visible sagging or indentation greater than 2.5 cm not caused by an inadequate base</li>
              <li>Physical flaws in the foam, coils, or latex that cause them to lose their shape</li>
              <li>Manufacturing defects in stitching, seams, and covers</li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl">What's not covered</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>Normal softening or comfort changes over time (this isn't a defect)</li>
              <li>Damage from improper support (missing slats, an unsuitable base, or misuse)</li>
              <li>Stains, burns, or damage from spills, pets, or improper cleaning</li>
              <li>Mattresses used without a mattress protector where staining occurred</li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl">How warranty coverage scales</h2>
            <p className="mt-3 text-muted-foreground">
              Years 1–5: full replacement or repair at no cost. Years 6–10: a prorated replacement
              cost applies, based on the number of years of use, plus shipping.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl">Filing a warranty claim</h2>
            <p className="mt-3 text-muted-foreground">
              Contact our team via the <Link to="/contact" className="link-underline">Contact page</Link>{" "}
              with your order number and photos of the issue. We'll assess your claim within 3–5
              business days and arrange an inspection, repair, or replacement as needed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
