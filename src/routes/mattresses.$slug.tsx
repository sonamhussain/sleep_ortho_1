import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Heart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { Stars } from "@/components/stars";
import { ReviewForm } from "@/components/review-form";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { formatINR, priceForSize, type Firmness, type Size } from "@/data/products";
import { getProductBySlug, getRelatedProducts } from "@/fns/product.fn";

export const Route = createFileRoute("/mattresses/$slug")({
  loader: async ({ params }) => {
    const product = await getProductBySlug({ data: params.slug });
    if (!product) throw notFound();
    const related = await getRelatedProducts({ data: product.id });
    return { product, related };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Product unavailable — SLEEP ORTHO" }, { name: "robots", content: "noindex" }],
      };
    }
    const { product } = loaderData;
    const title = `${product.name} — SLEEP ORTHO`;
    return {
      meta: [
        { title },
        { name: "description", content: product.description },
        { property: "og:title", content: title },
        { property: "og:description", content: product.description },
      ],
    };
  },
  component: ProductPage,
});

const PROMISES = ["Free Shipping", "100-Night Trial", "10-Year Warranty", "Easy Returns"];

interface ApiReview {
  id: string;
  customerName: string;
  rating: number;
  reviewText: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [size, setSize] = useState<Size>(
    product.sizes.includes("Queen") ? "Queen" : product.sizes[0]!,
  );
  const [firmness, setFirmness] = useState<Firmness>(product.firmnessOptions[1] ?? product.firmness);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const saved = wishlist.includes(product.id);
  const price = priceForSize(product.price, size);
  const queryClient = useQueryClient();

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", product.id],
    queryFn: async () => {
      const res = await fetch(`/api/reviews?productId=${product.id}&take=6`);
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json() as Promise<{ reviews: ApiReview[]; total: number }>;
    },
  });
  const productReviews = reviewsData?.reviews ?? [];

  return (
    <div className="pb-24">
      <div className="shell pt-6">
        <nav aria-label="Breadcrumb" className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link to="/mattresses" className="hover:text-foreground">
            Mattresses
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      <div className="shell mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="bg-secondary/50 aspect-square w-full overflow-hidden">
            <img
              src={product.images[activeImage]}
              alt={`${product.name} view ${activeImage + 1}`}
              width={1000}
              height={1000}
              className="size-full object-cover"
            />
          </div>
          <ul className="mt-3 grid grid-cols-4 gap-3">
            {product.images.concat(product.images[0]!).map((img, i) => (
              <li key={`${img}-${i}`}>
                <button
                  type="button"
                  onClick={() => setActiveImage(i % product.images.length)}
                  aria-label={`Show image ${i + 1}`}
                  className={cn(
                    "bg-secondary/50 block aspect-square w-full overflow-hidden border transition-colors",
                    activeImage === i % product.images.length
                      ? "border-primary"
                      : "border-transparent hover:border-input",
                  )}
                >
                  <img
                    src={img}
                    alt=""
                    loading="lazy"
                    width={300}
                    height={300}
                    className="size-full object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:pt-4">
          <h1 className="display-md">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Stars rating={product.rating} />
            <span>
              {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          <p className="font-display mt-6 text-3xl">{formatINR(price)}</p>
          {product.compareAt && (
            <p className="text-sm text-muted-foreground line-through">
              {formatINR(priceForSize(product.compareAt, size))}
            </p>
          )}

          <p className="mt-6 max-w-prose text-base leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <fieldset className="mt-8">
            <legend className="eyebrow">Firmness</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.firmnessOptions.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFirmness(f)}
                  aria-pressed={firmness === f}
                  className={cn(
                    "min-h-11 border px-4 text-sm transition-colors",
                    firmness === f
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input hover:bg-secondary",
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="eyebrow">Size</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={cn(
                    "min-h-11 border px-4 text-sm transition-colors",
                    size === s
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input hover:bg-secondary",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-input">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid size-12 place-items-center hover:bg-secondary"
              >
                <Minus className="size-4" strokeWidth={1.25} />
              </button>
              <span className="w-10 text-center text-sm">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => q + 1)}
                className="grid size-12 place-items-center hover:bg-secondary"
              >
                <Plus className="size-4" strokeWidth={1.25} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={saved}
              className="grid size-12 place-items-center border border-input hover:bg-secondary"
            >
              <Heart
                className={cn("size-4", saved && "fill-clay text-clay")}
                strokeWidth={1.25}
              />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => addToCart(product, size, firmness, qty)}
              className="bg-primary text-primary-foreground min-h-12 text-[0.72rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => addToCart(product, size, firmness, qty)}
              className="min-h-12 border border-primary text-[0.72rem] tracking-[0.18em] uppercase transition-colors hover:bg-secondary"
            >
              Buy Now
            </button>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="size-4 shrink-0" strokeWidth={1.25} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>

          <Accordion type="single" collapsible className="mt-10">
            {[
              { t: "Product details", c: product.description },
              { t: "Materials", c: product.materials },
              { t: "Firmness", c: `Available in ${product.firmnessOptions.join(", ")}.` },
              { t: "Dimensions", c: product.dimensions },
              { t: "Warranty", c: "10-year limited warranty against manufacturing defects." },
              { t: "Shipping", c: "Free delivery in 3–7 days. Old mattress removal on request." },
              {
                t: "Care instructions",
                c: "Rotate every three months. Cover is removable and machine washable at 30°C.",
              },
            ].map((row) => (
              <AccordionItem key={row.t} value={row.t} className="border-border">
                <AccordionTrigger className="py-4 text-sm hover:no-underline">
                  {row.t}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                  {row.c}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      <section className="shell section-y" aria-label="Reviews">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="display-md">Reviews</h2>
          <ReviewForm
            productId={product.id}
            onSuccess={() => queryClient.invalidateQueries({ queryKey: ["reviews", product.id] })}
          />
        </div>
        {productReviews.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">
            No reviews yet — be the first to share your experience.
          </p>
        ) : (
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {productReviews.map((r) => (
              <Reveal key={r.id} className="border-t border-border pt-6">
                <Stars rating={r.rating} />
                <p className="font-display mt-4 text-xl leading-snug">“{r.reviewText}”</p>
                <p className="mt-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  {r.customerName} · {r.isVerifiedPurchase ? "Verified Buyer" : "Verified Review"} ·{" "}
                  {new Date(r.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="shell" aria-label="You may also like">
        <h2 className="display-md">You may also like</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
