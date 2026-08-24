import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Mattresses", to: "/mattresses" },
      { label: "Find Your Perfect Match", to: "/mattresses" },
      { label: "New Arrivals", to: "/mattresses" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", to: "/contact" },
      { label: "Shipping", to: "/shipping" },
      { label: "Returns", to: "/returns" },
      { label: "Warranty", to: "/warranty" },
      { label: "Mattress Trial", to: "/mattress-trial" },
      { label: "FAQs", to: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", to: "/story" },
      { label: "Materials", to: "/materials" },
      { label: "Sustainability", to: "/sustainability" },
      { label: "Journal", to: "/journal" },
    ],
  },
];

const SOCIAL = ["Instagram", "Facebook", "Pinterest", "YouTube"];

export function SiteFooter() {
  return (
    <footer className="bg-secondary/60 border-t border-border">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:py-20">
        <div className="max-w-xs">
          <p className="font-display text-2xl tracking-[0.24em] uppercase">Sleep Ortho</p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Considered mattresses and accessories, made for deeper rest and calmer mornings.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="eyebrow">{col.title}</h2>
            <ul className="mt-5 space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Follow">
          <h2 className="eyebrow">Follow</h2>
          <ul className="mt-5 space-y-3">
            {SOCIAL.map((label) => (
              <li key={label} className="text-sm text-muted-foreground/70">
                {label}
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="shell flex flex-col gap-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SLEEP ORTHO. Privacy Policy | Terms | Accessibility</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5" strokeWidth={1.25} aria-hidden="true" /> Secure checkout
            </span>
            <span className="flex items-center gap-2" aria-label="Accepted payment methods">
              {["VISA", "MC", "AMEX", "UPI", "GPAY"].map((p) => (
                <span
                  key={p}
                  className="rounded-xs border border-border px-2 py-1 text-[0.6rem] tracking-widest"
                >
                  {p}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
