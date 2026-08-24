import { Link, createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";
import { useProducts } from "@/hooks/useProducts";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your Wishlist — SLEEP ORTHO" },
      { name: "description", content: "The mattresses and accessories you've saved at SLEEP ORTHO." },
      { property: "og:title", content: "Your Wishlist — SLEEP ORTHO" },
      { property: "og:description", content: "Saved mattresses and accessories from SLEEP ORTHO." },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist } = useStore();
  const { data } = useProducts({ take: 100 });
  const saved = (data?.products ?? []).filter((p) => wishlist.includes(p.id));

  return (
    <div className="shell section-y">
      <h1 className="display-lg">Wishlist</h1>
      {saved.length === 0 ? (
        <div className="py-16">
          <p className="text-muted-foreground">You haven't saved anything yet.</p>
          <Link
            to="/mattresses"
            className="bg-primary text-primary-foreground mt-6 inline-block min-h-12 px-6 text-[0.72rem] leading-[3rem] tracking-[0.18em] uppercase"
          >
            Shop Mattresses
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
