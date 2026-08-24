import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Leaf, Moon, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { Stars } from "@/components/stars";
import { HeroCarousel, useHeroImages } from "@/components/hero-carousel";
import { useProducts } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";
import { layers, type Product } from "@/data/products";
import catMattresses from "@/assets/cat-mattresses.jpg";
import catAccessories from "@/assets/cat-accessories.jpg";
import editorial1 from "@/assets/editorial-1.jpg";
import editorial2 from "@/assets/editorial-2.jpg";
import editorial3 from "@/assets/editorial-3.jpg";
import editorial4 from "@/assets/editorial-4.jpg";
import promoBanner from "@/assets/promo-banner.jpg";
import product2 from "@/assets/product-2.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SLEEP ORTHO — Premium Mattresses for Deeper Rest" },
      {
        name: "description",
        content:
          "Premium mattresses thoughtfully designed for deeper, more restorative sleep. 100-night trial, 10-year warranty and free delivery.",
      },
      { property: "og:title", content: "SLEEP ORTHO — Premium Mattresses for Deeper Rest" },
      {
        property: "og:description",
        content: "Sleep beautifully. Wake up better. Explore the SLEEP ORTHO mattress collection.",
      },
    ],
  }),
  component: Home,
});

const CATEGORIES = [
  { title: "Mattresses", copy: "Find your perfect sleep", image: catMattresses },
  { title: "Find Your Perfect Match", copy: "Complete your sleep space", image: catAccessories },
];

const PROMISES = [
  { icon: Moon, title: "100-Night Trial", copy: "Take your time finding your perfect comfort." },
  { icon: ShieldCheck, title: "10-Year Warranty", copy: "Long-lasting quality you can trust." },
  { icon: Truck, title: "Free Delivery", copy: "Delivered conveniently to your doorstep." },
  { icon: Leaf, title: "Premium Materials", copy: "Thoughtfully selected for better sleep." },
  { icon: Sparkles, title: "Certified Quality", copy: "Made with carefully tested materials." },
];

const EDITORIAL = [
  { title: "Better Sleep", image: editorial1, copy: "Nights that restore instead of interrupt." },
  { title: "Better Materials", image: editorial2, copy: "Natural fibres, honestly sourced." },
  { title: "Better Mornings", image: editorial3, copy: "Waking up without the stiffness." },
  { title: "Better Living", image: editorial4, copy: "A bedroom that feels calm again." },
];

function Home() {
  const [activeLayer, setActiveLayer] = useState(0);
  const [email, setEmail] = useState("");
  const { images: heroImages } = useHeroImages();
  const { data: featuredData } = useProducts({ featured: true, take: 4 });
  const { data: recentData } = useProducts({ take: 4 });
  const { data: midRangeData } = useProducts({ midRange: true, take: 4 });
  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", "home"],
    queryFn: async () => {
      const res = await fetch("/api/reviews?take=6");
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json() as Promise<{
        reviews: { id: string; customerName: string; rating: number; reviewText: string }[];
      }>;
    },
  });
  const homeReviews = reviewsData?.reviews ?? [];

  return (
    <>
      {/* Hero — dynamic marquee: rotates through admin-managed images
          (Master Admin → Content → Homepage Banners) instead of one static
          photo. Falls back gracefully to nothing if none are configured. */}
      <section aria-label="Introduction">
        {heroImages.length > 0 ? (
          <div className="relative">
            <HeroCarousel images={heroImages} />
            <div className="absolute inset-0 flex items-center">
              <div className="shell">
                <div className="max-w-xl text-[oklch(0.99_0.005_84)]">
                  <h1 className="display-xl">
                    Sleep beautifully.
                    <br />
                    Wake up better.
                  </h1>
                  <p className="mt-6 max-w-md text-base leading-relaxed opacity-90 sm:text-lg">
                    Premium mattresses thoughtfully designed for deeper, more restorative sleep.
                  </p>
                  <div className="mt-9 flex flex-wrap gap-3">
                    <Link
                      to="/mattresses"
                      className="bg-background text-foreground inline-flex min-h-12 items-center px-7 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
                    >
                      Shop Mattresses
                    </Link>
                    <Link
                      to="/story"
                      className="inline-flex min-h-12 items-center border border-current px-7 text-[0.7rem] tracking-[0.18em] uppercase transition-colors hover:bg-white/10"
                    >
                      Explore Collection
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-secondary flex h-[60vh] min-h-[420px] items-center">
            <div className="shell">
              <h1 className="display-xl">
                Sleep beautifully.
                <br />
                Wake up better.
              </h1>
              <Link
                to="/mattresses"
                className="bg-primary text-primary-foreground mt-9 inline-flex min-h-12 items-center px-7 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
              >
                Shop Mattresses
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Sleep Better — moved above "Shop the house" per brand brief */}
      <section className="shell section-y" aria-label="Why choose SLEEP ORTHO">
        <Reveal className="max-w-xl">
          <h2 className="display-lg">Sleep Better. Live Better.</h2>
        </Reveal>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {PROMISES.map((item, i) => (
            <Reveal key={item.title} delay={i * 60} className="border-t border-border pt-6">
              <item.icon className="size-6" strokeWidth={1} aria-hidden="true" />
              <h3 className="font-display mt-5 text-xl">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.copy}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="shell section-y" aria-label="Shop by category">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display-md">Shop the house</h2>
          <Link to="/mattresses" className="link-underline text-sm tracking-[0.16em] uppercase">
            View all
          </Link>
        </div>
        <div className="mt-10 -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => (
            <Reveal
              key={cat.title}
              delay={i * 70}
              className="w-[76vw] shrink-0 snap-start sm:w-auto"
            >
              <Link to="/mattresses" className="group block">
                <div className="bg-secondary relative aspect-3/4 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    width={1000}
                    height={1200}
                    className="size-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl">{cat.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{cat.copy}</p>
                  </div>
                  <ArrowUpRight
                    className="mt-1 size-5 shrink-0 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* The Mattress editorial */}
      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <Reveal>
            <p className="eyebrow">Editorial</p>
            <h2 className="display-lg mt-5">The Mattress</h2>
            <p className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground">
              Our mattresses combine responsive support, pressure-relieving comfort, and breathable
              materials to create a sleep experience designed around you.
            </p>
            <Link
              to="/mattresses"
              className="link-underline mt-9 inline-flex items-center gap-2 text-sm tracking-[0.16em] uppercase"
            >
              Discover our technology
              <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={90}>
            <img
              src={product2}
              alt="Layered hybrid mattress construction"
              loading="lazy"
              width={1000}
              height={1000}
              className="aspect-square w-full object-cover"
            />
          </Reveal>
        </div>
      </section>

      {/* Featured products — dynamically generated from the product database */}
      <ProductRail
        eyebrow="The Collection"
        title="Find Your Perfect Mattress"
        copy="Designed for every sleeper, every body, and every kind of comfort."
        products={featuredData?.products}
      />

      {/* Recently added — ordered by creation date, no manual curation needed */}
      <ProductRail
        eyebrow="Just In"
        title="Recently Added"
        copy="The newest additions to the SLEEP ORTHO collection."
        products={recentData?.products}
        tone="tinted"
      />

      {/* Mid-range — flagged by admins in Product Management */}
      <ProductRail
        eyebrow="Everyday Value"
        title="Mid-Range Favourites"
        copy="Considered comfort at a price built for everyday households."
        products={midRangeData?.products}
      />

      {/* Quiz CTA */}
      <section className="bg-primary text-primary-foreground">
        <div className="shell section-y text-center">
          <Reveal>
            <h2 className="display-lg mx-auto max-w-2xl">
              Not sure which mattress is right for you?
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed opacity-80">
              Answer a few simple questions and we'll help you find your perfect match.
            </p>
            <Link
              to="/finder"
              className="bg-background text-foreground mt-9 inline-flex min-h-12 items-center px-8 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
            >
              Find My Mattress
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Technology layers */}
      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">Construction</p>
            <h2 className="display-lg mt-5">Six layers, one purpose</h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              Select a layer to see how each part of the build contributes to support, airflow and
              pressure relief.
            </p>
            <div className="bg-background mt-9 p-6">
              <h3 className="font-display text-2xl">{layers[activeLayer]!.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {layers[activeLayer]!.copy}
              </p>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <ul className="flex flex-col gap-2">
              {layers.map((layer, i) => (
                <li key={layer.name}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveLayer(i)}
                    onFocus={() => setActiveLayer(i)}
                    onClick={() => setActiveLayer(i)}
                    aria-pressed={activeLayer === i}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 border px-5 text-left text-sm transition-all duration-500",
                      activeLayer === i
                        ? "border-primary bg-background min-h-20"
                        : "border-border bg-background/50 min-h-14 hover:bg-background",
                    )}
                  >
                    <span>{layer.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Editorial cards */}
      <section className="shell section-y" aria-label="Designed around better sleep">
        <Reveal className="max-w-xl">
          <h2 className="display-lg">Designed Around Better Sleep</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EDITORIAL.map((card, i) => (
            <Reveal key={card.title} delay={i * 70} className="group">
              <div className="bg-secondary aspect-4/5 overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  width={1200}
                  height={900}
                  className="size-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
              <h3 className="font-display mt-4 text-xl">{card.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{card.copy}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40" aria-label="Customer reviews">
        <div className="shell section-y">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal className="max-w-xl">
              <h2 className="display-lg">Loved by Better Sleepers</h2>
            </Reveal>
            <Link
              to="/mattresses"
              className="link-underline text-sm tracking-[0.16em] uppercase"
            >
              Shop &amp; leave a review
            </Link>
          </div>
          {homeReviews.length === 0 ? (
            <p className="mt-12 text-sm text-muted-foreground">
              Reviews will appear here once customers start sharing their experience.
            </p>
          ) : (
            <ul className="mt-12 -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
              {homeReviews.map((review) => (
                <li
                  key={review.id}
                  className="bg-background w-[82vw] shrink-0 snap-start p-7 sm:w-[52vw] lg:w-auto"
                >
                  <Stars rating={review.rating} />
                  <p className="font-display mt-5 text-2xl leading-snug">“{review.reviewText}”</p>
                  <p className="mt-6 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    {review.customerName} · Verified Buyer
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Before / After */}
      <section className="shell section-y" aria-label="Before and after">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="border border-border p-8 sm:p-12">
            <p className="eyebrow">Before</p>
            <ul className="font-display mt-6 space-y-2 text-2xl text-muted-foreground sm:text-3xl">
              <li>Restless nights</li>
              <li>Constant tossing</li>
              <li>Morning stiffness</li>
            </ul>
          </Reveal>
          <Reveal delay={90} className="bg-primary text-primary-foreground p-8 sm:p-12">
            <p className="eyebrow text-primary-foreground/70">After</p>
            <ul className="font-display mt-6 space-y-2 text-2xl sm:text-3xl">
              <li>Deeper sleep</li>
              <li>Better support</li>
              <li>Energized mornings</li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Promo banner */}
      <section className="relative isolate">
        <img
          src={promoBanner}
          alt="Softly lit bedroom at dusk"
          loading="lazy"
          width={1920}
          height={912}
          className="h-[60dvh] min-h-[380px] w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-0 flex items-center">
          <div className="shell">
            <div className="max-w-lg text-[oklch(0.99_0.005_84)]">
              <h2 className="display-lg">Your Best Sleep Starts Tonight</h2>
              <p className="mt-5 text-base opacity-90">
                Experience premium comfort with our 100-night trial.
              </p>
              <Link
                to="/mattresses"
                className="bg-background text-foreground mt-8 inline-flex min-h-12 items-center px-8 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
              >
                Shop Mattresses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="shell section-y" aria-label="Newsletter">
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="display-md">Sleep Better, Live Better</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Join our community for sleep tips, exclusive offers, and new product updates.
          </p>
          <form
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              setEmail("");
              toast.success("You're on the list.");
            }}
          >
            <label htmlFor="newsletter" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="min-h-12 flex-1 border border-input bg-transparent px-4 text-sm"
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground min-h-12 px-8 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
            >
              Subscribe
            </button>
          </form>
        </Reveal>
      </section>
    </>
  );
}

/** A titled row of ProductCards, sourced live from /api/products. */
function ProductRail({
  eyebrow,
  title,
  copy,
  products,
  tone = "plain",
}: {
  eyebrow: string;
  title: string;
  copy: string;
  products?: Product[] | undefined;
  tone?: "plain" | "tinted";
}) {
  if (products !== undefined && products.length === 0) return null;

  return (
    <section
      className={cn("section-y", tone === "tinted" ? "bg-secondary/40" : undefined)}
      aria-label={title}
    >
      <div className="shell">
        <Reveal className="max-w-xl">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="display-lg mt-4">{title}</h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">{copy}</p>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {products === undefined
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-secondary/50 aspect-4/5 animate-pulse" />
              ))
            : products.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
        </div>
        <div className="mt-12 text-center">
          <Link
            to="/mattresses"
            className="inline-flex min-h-12 items-center border border-primary px-8 text-[0.7rem] tracking-[0.18em] uppercase transition-colors hover:bg-secondary"
          >
            Shop all mattresses
          </Link>
        </div>
      </div>
    </section>
  );
}
