import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Stars } from "@/components/stars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { formatINR, type Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.includes(product.id);
  const secondary = product.images[1] ?? product.images[0]!;

  return (
    <article className="group relative flex flex-col">
      <Link
        to="/mattresses/$slug"
        params={{ slug: product.slug }}
        className="bg-secondary/50 relative block aspect-4/5 overflow-hidden"
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          width={1000}
          height={1000}
          className="absolute inset-0 size-full object-cover transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:opacity-0"
        />
        <img
          src={secondary}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width={1000}
          height={1000}
          className="absolute inset-0 size-full scale-[1.04] object-cover opacity-0 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100"
        />
        {product.badge && (
          <span className="bg-background/90 absolute top-3 left-3 px-2.5 py-1 text-[0.6rem] tracking-[0.18em] uppercase">
            {product.badge}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
        aria-pressed={saved}
        className="bg-background/85 absolute top-2 right-2 grid size-11 place-items-center rounded-full transition-colors hover:bg-background"
      >
        <Heart
          className={cn("size-4", saved ? "fill-clay text-clay" : "text-foreground")}
          strokeWidth={1.25}
        />
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight">
            <Link to="/mattresses/$slug" params={{ slug: product.slug }}>
              {product.name}
            </Link>
          </h3>
          <p className="text-sm whitespace-nowrap">{formatINR(product.price)}</p>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.tagline}</p>
        <p className="mt-2 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
          {product.type} · {product.firmness}
        </p>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Stars rating={product.rating} />
          <span>
            {product.rating} ({product.reviews})
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              addToCart(product, product.sizes.includes("Queen") ? "Queen" : product.sizes[0]!, product.firmness)
            }
            className="bg-primary text-primary-foreground min-h-11 flex-1 px-4 text-[0.7rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
          >
            Quick Add
          </button>
          <Link
            to="/mattresses/$slug"
            params={{ slug: product.slug }}
            className="min-h-11 border border-input px-4 text-[0.7rem] leading-[2.6rem] tracking-[0.18em] uppercase transition-colors hover:bg-secondary"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
